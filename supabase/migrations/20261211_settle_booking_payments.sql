-- Atomically settle one Razorpay capture across a single reservation or a complete group.
-- Apply through the normal Supabase migration workflow before enabling the new payment handlers.

CREATE OR REPLACE FUNCTION public.settle_captured_booking_payment(
  p_booking_ids UUID[],
  p_order_id TEXT,
  p_payment_id TEXT,
  p_amount_paise BIGINT,
  p_signature TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_expected INTEGER := cardinality(p_booking_ids);
  v_count INTEGER;
  v_amount BIGINT;
  v_changed INTEGER;
BEGIN
  IF v_expected IS NULL OR v_expected NOT BETWEEN 1 AND 4
     OR NULLIF(p_order_id, '') IS NULL OR NULLIF(p_payment_id, '') IS NULL
     OR p_amount_paise IS NULL OR p_amount_paise < 1 THEN
    RAISE EXCEPTION 'Invalid settlement details';
  END IF;

  -- Match the exclusion locks used by booking creation, in the same order for every group.
  PERFORM pg_advisory_xact_lock(hashtext(locked.unit_id))
  FROM (SELECT DISTINCT unit_id FROM public.bookings WHERE id = ANY(p_booking_ids) ORDER BY unit_id) AS locked;
  PERFORM id FROM public.bookings WHERE id = ANY(p_booking_ids) ORDER BY id FOR UPDATE;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> v_expected THEN
    RAISE EXCEPTION 'One or more reservations could not be found';
  END IF;

  PERFORM id FROM public.payment_transactions
    WHERE booking_id = ANY(p_booking_ids) AND order_id = p_order_id ORDER BY id FOR UPDATE;

  SELECT COUNT(DISTINCT b.id), SUM(t.amount_paise)
    INTO v_count, v_amount
    FROM public.bookings b
    JOIN public.payment_transactions t ON t.booking_id = b.id
    WHERE b.id = ANY(p_booking_ids)
      AND t.order_id = p_order_id
      AND t.currency = 'INR'
      AND t.gateway = 'razorpay'
      AND t.amount_paise = round(b.advance_paid_amount * 100)
      AND (
        (t.status IN ('created', 'authorized') AND t.payment_id IS NULL)
        OR (t.status = 'captured' AND t.payment_id = p_payment_id)
      );

  IF v_count <> v_expected OR v_amount IS DISTINCT FROM p_amount_paise OR
     (SELECT COUNT(*) FROM public.payment_transactions WHERE order_id = p_order_id) <> v_expected THEN
    RAISE EXCEPTION 'Order, amount or payment does not match the complete reservation';
  END IF;

  IF EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = ANY(p_booking_ids) AND NOT (
    (b.booking_status = 'pending' AND b.payment_status = 'pending'
      AND b.created_at > (now() - interval '24 hours') AND b.gateway_payment_id IS NULL)
    OR (b.gateway_payment_id IS NOT DISTINCT FROM p_payment_id
      AND b.payment_status IN ('advance_paid', 'fully_paid')
      AND b.booking_status IN ('confirmed', 'checked_in', 'completed'))
  )) THEN
    RAISE EXCEPTION 'Reservation is no longer eligible for this payment';
  END IF;

  UPDATE public.bookings
    SET payment_status = 'advance_paid', booking_status = 'confirmed', gateway_payment_id = p_payment_id
    WHERE id = ANY(p_booking_ids) AND booking_status = 'pending' AND payment_status = 'pending';
  GET DIAGNOSTICS v_changed = ROW_COUNT;

  UPDATE public.payment_transactions
    SET payment_id = p_payment_id, status = 'captured', signature = COALESCE(p_signature, signature)
    WHERE booking_id = ANY(p_booking_ids) AND order_id = p_order_id AND status <> 'captured';

  RETURN jsonb_build_object(
    'changed', v_changed > 0,
    'bookings', (SELECT jsonb_agg(to_jsonb(b)) FROM public.bookings b WHERE b.id = ANY(p_booking_ids))
  );
END;
$$;
REVOKE ALL ON FUNCTION public.settle_captured_booking_payment(UUID[], TEXT, TEXT, BIGINT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.settle_captured_booking_payment(UUID[], TEXT, TEXT, BIGINT, TEXT) TO service_role;

-- Match public availability and keep unpaid holds time-bounded.
CREATE OR REPLACE FUNCTION public.create_booking_if_available(
  p_booking JSONB,
  p_total_units INTEGER
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_booking public.bookings;
  v_overlap_count INTEGER;
BEGIN
  v_booking := jsonb_populate_record(NULL::public.bookings, p_booking);

  IF p_total_units IS NULL OR p_total_units < 1 THEN
    RAISE EXCEPTION 'Residence inventory is unavailable.';
  END IF;
  IF v_booking.unit_id IS NULL OR v_booking.check_in_date IS NULL OR v_booking.check_out_date IS NULL THEN
    RAISE EXCEPTION 'Reservation details are incomplete.';
  END IF;
  IF v_booking.check_in_date < (now() AT TIME ZONE 'Asia/Kolkata')::date THEN
    RAISE EXCEPTION 'Check-in date is in the past.';
  END IF;
  IF v_booking.check_out_date <= v_booking.check_in_date THEN
    RAISE EXCEPTION 'Check-out date must be after check-in.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(v_booking.unit_id));

  IF EXISTS (
    SELECT 1
    FROM public.blocked_dates AS blocked
    WHERE blocked.unit_id = v_booking.unit_id
      AND blocked.blocked_date >= v_booking.check_in_date
      AND blocked.blocked_date < v_booking.check_out_date
  ) THEN
    RAISE EXCEPTION 'The residence is unavailable for one or more selected dates.';
  END IF;

  SELECT COUNT(*) INTO v_overlap_count
  FROM public.bookings AS existing
  WHERE existing.unit_id = v_booking.unit_id
    AND existing.booking_status <> 'cancelled'
    AND existing.payment_status NOT IN ('failed', 'cancelled', 'refunded')
    AND (existing.booking_status <> 'pending' OR existing.payment_status <> 'pending'
      OR existing.created_at > now() - interval '24 hours')
    AND existing.check_in_date < v_booking.check_out_date
    AND existing.check_out_date > v_booking.check_in_date;

  IF v_overlap_count >= p_total_units THEN
    RAISE EXCEPTION 'The residence is no longer available for the selected dates.';
  END IF;

  INSERT INTO public.bookings (
    id, booking_code, unit_id, guest_name, guest_phone, guest_email,
    is_international, special_requests, stay_purpose, check_in_date,
    check_out_date, total_nights, adults_count, kids_count, extra_guests_count,
    selected_addons, base_rent_total, extra_guests_total, addons_total,
    gross_total, advance_paid_amount, balance_due_amount, payment_status,
    booking_status, balance_collected
  ) VALUES (
    COALESCE(v_booking.id, gen_random_uuid()), v_booking.booking_code, v_booking.unit_id,
    v_booking.guest_name, v_booking.guest_phone, v_booking.guest_email,
    COALESCE(v_booking.is_international, FALSE), v_booking.special_requests,
    v_booking.stay_purpose, v_booking.check_in_date, v_booking.check_out_date,
    v_booking.total_nights, v_booking.adults_count, COALESCE(v_booking.kids_count, 0),
    COALESCE(v_booking.extra_guests_count, 0), COALESCE(v_booking.selected_addons, '[]'::jsonb),
    v_booking.base_rent_total, COALESCE(v_booking.extra_guests_total, 0),
    COALESCE(v_booking.addons_total, 0), v_booking.gross_total,
    COALESCE(v_booking.advance_paid_amount, 0), v_booking.balance_due_amount,
    COALESCE(v_booking.payment_status, 'pending'), COALESCE(v_booking.booking_status, 'pending'),
    COALESCE(v_booking.balance_collected, FALSE)
  ) RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking_if_available(JSONB, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_booking_if_available(JSONB, INTEGER) TO service_role;

-- Contact values are taken from the server-verified auth session, or an authenticated admin.
CREATE OR REPLACE FUNCTION public.list_bookings_by_verified_contact(p_email TEXT, p_phone TEXT)
RETURNS SETOF public.bookings
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT b.*
  FROM public.bookings b
  CROSS JOIN LATERAL (SELECT regexp_replace(b.guest_phone, '[^0-9]', '', 'g') AS digits) contact
  WHERE (p_email IS NOT NULL AND lower(trim(b.guest_email)) = p_email)
     OR (p_phone IS NOT NULL AND
         CASE WHEN length(contact.digits) = 10 THEN '91' || contact.digits ELSE contact.digits END = p_phone)
  ORDER BY b.created_at DESC;
$$;
REVOKE ALL ON FUNCTION public.list_bookings_by_verified_contact(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_bookings_by_verified_contact(TEXT, TEXT) TO service_role;
