import { validateBookingDates } from "@/lib/booking/dates";
import { matchesGuestIdentity, normalizeGuestPhone } from "@/lib/auth-guard";
import crypto from "crypto";
import { requireCapturedRazorpayPayment, verifyRazorpayCheckoutSignature } from "@/lib/razorpay/client";
import {
  BookingRecord,
  StayPurposeType,
  SelectedPaidAddon,
} from "@/types/booking";
import { calculateFlatelPrice, FareCalculationResult } from "@/lib/pricing";
import { getPromoListPricePerNight, resolvePromoCode } from "@/lib/promo-codes";
import { createAdminClient } from "@/lib/supabase/admin";
import { InventoryService } from "@/lib/inventory-service";
import { CalendarService } from "@/lib/calendar-service";
import { AddonService } from "@/lib/addon-service";
import { getMasterAddonById } from "@/lib/mock-rooms";
import { MembershipService } from "@/lib/membership/membership-service";
import { getMembershipTier } from "@/lib/membership/membership-content";
import { MAX_CART_FLATS, type CartItem } from "@/lib/booking/cart";
import { notifyBookingConfirmed } from "@/lib/notifications/dispatch";

export interface CreateBookingData {
  unitId: string; // e.g. "1bhk", "2bhk", "3bhk", "4bhk", "5bhk"
  checkInDate: string; // "YYYY-MM-DD"
  checkOutDate: string; // "YYYY-MM-DD"
  adultsCount: number;
  kidsCount: number;
  stayPurpose: StayPurposeType;
  selectedAddons?: SelectedPaidAddon[];
  /** Flatel Member ID (e.g. FL-AB12CD). Verified server-side against the guest's email or phone. */
  memberCode?: string;
  /** Optional promo code (e.g. WELCOME DEAR). Verified server-side against ACTIVE_PROMO_CODES. */
  promoCode?: string;
  guest: {
    fullName: string;
    email: string;
    phone: string;
    specialRequests?: string;
    isInternational?: boolean;
  };
}

export interface CreateGroupBookingData {
  /** One entry per physical flat, with the guests assigned to it. */
  items: CartItem[];
  checkInDate: string;
  checkOutDate: string;
  stayPurpose: StayPurposeType;
  /** Services for the whole group: charged once, on the first flat's booking. */
  selectedAddons?: SelectedPaidAddon[];
  memberCode?: string;
  guest: CreateBookingData["guest"];
}

export interface PaymentVerificationData {
  bookingId: string;
  orderId?: string;
  paymentId: string;
  signature?: string;
  /** Accepted for legacy callers only; never changes payment verification. */
  isSandbox?: boolean;
}

export interface DashboardStats {
  todayArrivals: number;
  activeOccupancies: number;
  totalCapacityUnits: number;
  totalAdvanceCollected: number;
  pendingBalanceDue: number;
  occupancyRate: number;
  totalBookings: number;
}

const hyderabadTodayFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata",
  dateStyle: "short",
});

// In-memory fallback and runtime cache
const globalBookingsMap = new Map<string, BookingRecord>();
let isTestIsolatedStore = false;

function generateBookingCode(): string {
  // Format: FLT-XXXXXXXX (12 characters, fits within database VARCHAR(20) limit)
  return `FLT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

function mapDbRowToBookingRecord(row: Record<string, unknown>): BookingRecord {
  return {
    id: String(row.id || ""),
    bookingCode: String(row.booking_code || ""),
    unitId: String(row.unit_id || ""),
    guest: {
      fullName: String(row.guest_name || ""),
      email: String(row.guest_email || ""),
      phone: String(row.guest_phone || ""),
      specialRequests: String(row.special_requests || ""),
      isInternational: Boolean(row.is_international),
    },
    stayPurpose: (row.stay_purpose as StayPurposeType) || "accommodation_only",
    checkInDate: String(row.check_in_date || ""),
    checkOutDate: String(row.check_out_date || ""),
    totalNights: Number(row.total_nights || 1),
    adultsCount: Number(row.adults_count || 1),
    kidsCount: Number(row.kids_count || 0),
    extraGuestsCount: Number(row.extra_guests_count || 0),
    selectedAddons: (row.selected_addons as SelectedPaidAddon[]) || [],
    pricing: {
      nights: Number(row.total_nights || 1),
      standardBaseRent: Number(row.base_rent_total || 0),
      discountRate: 0,
      discountSource: null,
      baseRentDiscount: 0,
      baseRent: Number(row.base_rent_total || 0),
      extraAdults: Number(row.extra_guests_count || 0),
      extraGuestsTotal: Number(row.extra_guests_total || 0),
      addonsTotal: Number(row.addons_total || 0),
      grossTotal: Number(row.gross_total || 0),
      flatAdvance: Math.max(0, Number(row.advance_paid_amount || 0) - Number(row.addons_total || 0)),
      servicesPrepaid: Number(row.addons_total || 0),
      advancePayable: Number(row.advance_paid_amount || 0),
      balanceDueOnArrival: Number(row.balance_due_amount || 0),
    },
    paymentOption: "advance_20",
    paymentStatus: (row.payment_status || "pending") as BookingRecord["paymentStatus"],
    bookingStatus: (row.booking_status || "pending") as BookingRecord["bookingStatus"],
    balanceCollected: Boolean(row.balance_collected),
    gatewayPaymentId: row.gateway_payment_id ? String(row.gateway_payment_id) : undefined,
    groupCode: row.group_code ? String(row.group_code) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export class BookingService {
  static async recordPaymentOrder(bookingId: string, orderId: string, amountPaise: number): Promise<void> {
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 1) {
      throw new Error("Payment amount is invalid.");
    }
    const supabase = createAdminClient();
    const { error } = await supabase.from("payment_transactions").insert({
      booking_id: bookingId,
      gateway: "razorpay",
      order_id: orderId,
      amount_paise: amountPaise,
      currency: "INR",
      status: "created",
    });
    if (error) throw new Error(`Could not save payment order: ${error.message}`);
  }

  /**
   * Verifies if a unit is available between check-in and check-out dates
   * (Checks BOTH confirmed bookings and calendar blackouts)
   */
  static async checkAvailability(
    unitId: string,
    checkInDate: string,
    checkOutDate: string,
    excludeBookingId?: string
  ): Promise<{ available: boolean; reason?: string; verified?: boolean }> {
    let room;
    try {
      room = await InventoryService.getAuthoritativeUnitBySlug(unitId);
    } catch (error) {
      // Could not look the unit up at all: not "booked", just unverified (still blocks booking)
      return {
        available: false,
        verified: false,
        reason: error instanceof Error ? error.message : "Property availability could not be verified.",
      };
    }

    let checkIn: Date;
    let checkOut: Date;
    try {
      ({ checkIn, checkOut } = validateBookingDates(checkInDate, checkOutDate));
    } catch (error) {
      return { available: false, reason: (error as Error).message };
    }

    // 1. Check Calendar Blackouts from Supabase blocked_dates
    const blackoutCheck = await CalendarService.isRangeBlocked(room.slug, checkInDate, checkOutDate);
    if (blackoutCheck.isBlocked) {
      return {
        available: false,
        reason: blackoutCheck.reason || "The selected dates are blocked for property maintenance or private hold.",
      };
    }

    // 2. Check Overlapping Bookings from Supabase
    const holdCutoff = Date.now() - 24 * 60 * 60 * 1000;
    let existingOverlapsCount = 0;
    if (!isTestIsolatedStore) {
        const supabase = createAdminClient();
        const { data: dbBookings, error } = await supabase
          .from("bookings")
          .select("id, check_in_date, check_out_date, booking_status, payment_status, created_at")
          .eq("unit_id", room.slug)
          .neq("booking_status", "cancelled")
          .not("payment_status", "in", "(failed,cancelled,refunded)");
        if (error) throw new Error(`Could not verify reservation availability: ${error.message}`);

        if (dbBookings && dbBookings.length > 0) {
          for (const b of dbBookings) {
            if (excludeBookingId && b.id === excludeBookingId) continue;
            if (b.booking_status === "pending" && b.payment_status === "pending" && Date.parse(b.created_at) <= holdCutoff) continue;
            const bIn = new Date(b.check_in_date);
            const bOut = new Date(b.check_out_date);
            if (checkIn < bOut && checkOut > bIn) {
              existingOverlapsCount++;
            }
          }
        }
    } else {
      const memBookings = Array.from(globalBookingsMap.values()).filter((b) => {
        if (b.unitId !== room.id && b.unitId !== room.slug) return false;
        if (excludeBookingId && b.id === excludeBookingId) return false;
        if (b.bookingStatus === "cancelled" || b.paymentStatus === "failed") return false;
        const bIn = new Date(b.checkInDate);
        const bOut = new Date(b.checkOutDate);
        return checkIn < bOut && checkOut > bIn;
      });
      existingOverlapsCount = memBookings.length;
    }


    if (existingOverlapsCount >= room.totalUnits) {
      return {
        available: false,
        reason: `All ${room.totalUnits} unit(s) of ${room.title} are reserved for the selected dates.`,
      };
    }

    return { available: true };
  }

  /**
   * Server-side independent calculation and booking intent creation
   */
  static async createBookingIntent(data: CreateBookingData): Promise<{
    booking: BookingRecord;
    advancePayablePaise: number;
    requiresPayment: boolean;
  }> {
    const room = await InventoryService.getAuthoritativeUnitBySlug(data.unitId);

    const { nights: diffDays } = validateBookingDates(data.checkInDate, data.checkOutDate);

    // 2. Strict guest occupancy validation
    if (!Number.isSafeInteger(data.adultsCount) || data.adultsCount < 1) {
      throw new Error("At least 1 adult guest is required.");
    }
    if (data.adultsCount > room.maxAdults) {
      throw new Error(
        `Selected adults (${data.adultsCount}) exceeds property limit of ${room.maxAdults} adults.`
      );
    }
    if (!Number.isSafeInteger(data.kidsCount) || data.kidsCount < 0) {
      throw new Error("Children count must be a non-negative whole number.");
    }
    if (
      typeof room.maxChildren === "number" &&
      data.kidsCount > room.maxChildren
    ) {
      throw new Error(
        `Selected children (${data.kidsCount}) exceeds safety capacity of ${room.maxChildren}.`
      );
    }

    // Guest contact validation
    if (!data.guest || typeof data.guest !== "object") {
      throw new Error("Guest details are required.");
    }
    if (!data.guest.fullName?.trim()) {
      throw new Error("Guest full name is required.");
    }
    if (!data.guest.email?.trim() || !data.guest.email.includes("@")) {
      throw new Error("Valid guest email address is required.");
    }
    if (!data.guest.phone?.trim() || data.guest.phone.trim().length < 8) {
      throw new Error("Valid WhatsApp mobile phone number is required.");
    }

    // 3. Availability check
    const availability = await this.checkAvailability(
      room.slug,
      data.checkInDate,
      data.checkOutDate
    );
    if (!availability.available) {
      throw new Error(availability.reason || "Property is unavailable for the selected dates.");
    }

    // Member rate: only applied after the Member ID is verified against this guest's contact details.
    let verifiedMember: Awaited<ReturnType<typeof MembershipService.findForBooking>> = null;
    if (data.memberCode?.trim()) {
      verifiedMember = await MembershipService.findForBooking({
        code: data.memberCode,
        email: data.guest.email,
        phone: data.guest.phone,
        stayStart: data.checkInDate,
      });
      if (!verifiedMember) {
        throw new Error("That Member ID could not be verified for this email or phone number, or it has expired. Remove it to continue without the member rate.");
      }
    }

    // 4. Server-Side Trusted Price Recalculation using live Supabase addon catalog
    const verifiedAddons: SelectedPaidAddon[] = [];
    const allAddons: SelectedPaidAddon[] = [];
    if (data.selectedAddons && Array.isArray(data.selectedAddons) && data.selectedAddons.length > 0) {
      const liveAddons = isTestIsolatedStore
        ? []
        : await AddonService.getAllAddons({ onlyActive: true }).catch(() => []);
      const liveById = new Map(liveAddons.map((addon) => [addon.id, addon]));

      for (const rawAddon of data.selectedAddons) {
        if (!rawAddon || !rawAddon.id) continue;
        const live = liveById.get(rawAddon.id);
        if (live) {
          if (!live.is_free && typeof live.price === "number" && live.price > 0) {
            const trustedAddon: SelectedPaidAddon = {
              id: live.id,
              name: live.service_name,
              price: live.price,
              pricingType: live.pricing_type === "per_night" ? "per_night" : "per_booking",
            };
            allAddons.push(trustedAddon);
            verifiedAddons.push(trustedAddon);
          } else {
            allAddons.push({
              id: live.id,
              name: live.service_name,
              price: 0,
              pricingType: live.is_free ? "per_booking" : "quote",
            });
          }
          continue;
        }

        const master = isTestIsolatedStore ? getMasterAddonById(rawAddon.id) : undefined;
        if (master && typeof master.price === "number" && master.price > 0) {
          const trustedAddon: SelectedPaidAddon = {
            id: master.id,
            name: master.name,
            price: master.price,
            pricingType: master.pricingType === "per_night" ? "per_night" : "per_booking",
          };
          allAddons.push(trustedAddon);
          verifiedAddons.push(trustedAddon);
        } else if (master) {
          allAddons.push({
            id: master.id,
            name: master.name,
            price: 0,
            pricingType: "quote",
          });
        }
      }
    }

    const verifiedPromo = resolvePromoCode(data.promoCode);
    const listPricePerNight = getPromoListPricePerNight(room.basePricePerNight);

    const fareResult: FareCalculationResult = calculateFlatelPrice({
      nights: diffDays,
      basePricePerNight: listPricePerNight,
      baseAdults: room.baseAdults,
      selectedAdults: data.adultsCount,
      selectedKids: data.kidsCount,
      extraPersonFee: room.extraPersonFeePerNight,
      selectedPaidAddons: verifiedAddons,
      promoDiscountRate: verifiedPromo?.discountRate,
      memberDiscountRate: verifiedMember ? getMembershipTier(verifiedMember.tier).discountPercent / 100 : undefined,
    });

    const bookingId = crypto.randomUUID();
    let bookingCode = generateBookingCode();
    while (Array.from(globalBookingsMap.values()).some((b) => b.bookingCode === bookingCode)) {
      bookingCode = generateBookingCode();
    }

    const bookingRecord: BookingRecord = {
      id: bookingId,
      bookingCode,
      unitId: room.slug,
      guest: {
        fullName: data.guest.fullName.trim(),
        email: data.guest.email.trim().toLowerCase(),
        phone: data.guest.phone.trim(),
        specialRequests: data.guest.specialRequests?.trim() || "",
        isInternational: Boolean(data.guest.isInternational),
      },
      stayPurpose: data.stayPurpose || "accommodation_only",
      checkInDate: data.checkInDate,
      checkOutDate: data.checkOutDate,
      totalNights: diffDays,
      adultsCount: data.adultsCount,
      kidsCount: data.kidsCount,
      extraGuestsCount: fareResult.extraAdults,
      selectedAddons: allAddons,
      pricing: fareResult,
      paymentOption: "advance_20",
      paymentStatus: "pending",
      bookingStatus: "pending",
      balanceCollected: false,
      createdAt: new Date().toISOString(),
    };

    // Persist under a per-unit database lock so concurrent requests cannot overbook inventory.
    if (!isTestIsolatedStore) {
        const supabase = createAdminClient();
        const { error } = await supabase.rpc("create_booking_if_available", {
          p_total_units: room.totalUnits,
          p_booking: {
            id: bookingRecord.id,
            booking_code: bookingRecord.bookingCode,
            unit_id: bookingRecord.unitId,
            guest_name: bookingRecord.guest.fullName,
            guest_phone: bookingRecord.guest.phone,
            guest_email: bookingRecord.guest.email,
            is_international: bookingRecord.guest.isInternational ?? false,
            special_requests: bookingRecord.guest.specialRequests || null,
            stay_purpose: bookingRecord.stayPurpose,
            check_in_date: bookingRecord.checkInDate,
            check_out_date: bookingRecord.checkOutDate,
            total_nights: bookingRecord.totalNights,
            adults_count: bookingRecord.adultsCount,
            kids_count: bookingRecord.kidsCount,
            extra_guests_count: bookingRecord.extraGuestsCount,
            selected_addons: bookingRecord.selectedAddons,
            base_rent_total: bookingRecord.pricing.baseRent,
            extra_guests_total: bookingRecord.pricing.extraGuestsTotal,
            addons_total: bookingRecord.pricing.addonsTotal,
            gross_total: bookingRecord.pricing.grossTotal,
            advance_paid_amount: bookingRecord.pricing.advancePayable,
            balance_due_amount: bookingRecord.pricing.balanceDueOnArrival,
            payment_status: bookingRecord.paymentStatus,
            booking_status: bookingRecord.bookingStatus,
            balance_collected: bookingRecord.balanceCollected,
          },
        });
        if (error) throw new Error(`Could not save reservation details: ${error.message}`);

        if (verifiedMember) {
          const { error: memberLinkError } = await supabase
            .from("bookings")
            .update({
              membership_id: verifiedMember.id,
              member_discount_amount: fareResult.discountSource === "member" ? fareResult.baseRentDiscount : 0,
            })
            .eq("id", bookingRecord.id);
          if (memberLinkError) console.error("Could not record member usage for booking", bookingRecord.bookingCode);
        }
    }
    globalBookingsMap.set(bookingId, bookingRecord);


    return {
      booking: bookingRecord,
      advancePayablePaise: fareResult.advancePayable * 100,
      requiresPayment: fareResult.advancePayable > 0,
    };
  }

  /**
   * Retrieves booking by UUID or booking code (e.g. FLT-84920)
   */
  static async getBooking(identifier: string): Promise<BookingRecord | null> {
    const normalized = identifier.trim().toUpperCase();

    if (isTestIsolatedStore) {
      return Array.from(globalBookingsMap.values()).find((booking) =>
        booking.bookingCode.toUpperCase() === normalized || booking.id === identifier
      ) ?? null;
    }

    // Query Supabase
    try {
      const supabase = createAdminClient();
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier.trim());
      const query = supabase.from("bookings").select("*");
      
      const { data, error } = isUuid
        ? await query.eq("id", identifier.trim()).maybeSingle()
        : await query.eq("booking_code", normalized).maybeSingle();

      if (!error && data) {
        const record = mapDbRowToBookingRecord(data);
        globalBookingsMap.set(record.id, record);
        return record;
      }
    } catch {
      // ignore
    }

    return null;
  }

  /**
   * Server-side payment verification and confirmation
   */
  static async confirmPayment(data: PaymentVerificationData, trustedWebhook = false): Promise<BookingRecord> {
    const booking = await this.getBooking(data.bookingId);
    if (!booking) {
      throw new Error(`Booking ${data.bookingId} not found.`);
    }

    if (booking.groupCode) throw new Error("Use the combined reservation to confirm this payment.");
    if (!data.orderId) throw new Error("Payment reference is incomplete.");
    const [confirmed] = await this.settleCapturedPayment([booking], data.orderId, data.paymentId, data.signature, trustedWebhook);
    return confirmed;
  }

  private static async settleCapturedPayment(
    bookings: BookingRecord[],
    orderId: string,
    paymentId: string,
    signature: string | undefined,
    trustedWebhook: boolean
  ): Promise<BookingRecord[]> {
    if (!orderId || !paymentId) throw new Error("Payment reference is incomplete.");
    if (!trustedWebhook && !verifyRazorpayCheckoutSignature(orderId, paymentId, signature)) {
      throw new Error("Invalid payment signature verification failed.");
    }

    const expectedAmount = bookings.reduce((total, booking) => total + Math.round(booking.pricing.advancePayable * 100), 0);
    await requireCapturedRazorpayPayment(orderId, paymentId, expectedAmount);
    const { data, error } = await createAdminClient().rpc("settle_captured_booking_payment", {
      p_booking_ids: bookings.map((booking) => booking.id),
      p_order_id: orderId,
      p_payment_id: paymentId,
      p_amount_paise: expectedAmount,
      p_signature: signature ?? null,
    });
    if (error || !data?.bookings?.length) {
      console.error("Booking settlement could not be saved", { errorCode: error?.code });
      throw new Error("Payment was verified, but the reservation could not be saved. Contact support before retrying.");
    }

    const settled = (data.bookings as Record<string, unknown>[]).map(mapDbRowToBookingRecord);
    const byId = new Map(settled.map((booking) => [booking.id, booking]));
    const ordered = bookings.map((booking) => byId.get(booking.id)!);
    if (data.changed) await notifyBookingConfirmed(ordered);
    return ordered;
  }

  /**
   * Records payment failure
   */
  static async markPaymentFailed(bookingId: string, reason?: string): Promise<BookingRecord> {
    const booking = await this.getBooking(bookingId);
    if (!booking) {
      throw new Error(`Booking ${bookingId} not found.`);
    }

    if (booking.paymentStatus === "failed") return booking;
    if (booking.bookingStatus !== "pending" || booking.paymentStatus !== "pending") {
      throw new Error("Only an unpaid reservation can be marked as failed.");
    }

    if (!isTestIsolatedStore) {
      const { data, error } = await createAdminClient().from("bookings")
        .update({ payment_status: "failed", booking_status: "cancelled" })
        .eq("id", booking.id).eq("booking_status", "pending").eq("payment_status", "pending")
        .select("*").maybeSingle();
      if (error || !data) throw new Error("The unpaid reservation could not be released.");
      return mapDbRowToBookingRecord(data);
    }

    const failed = { ...booking, paymentStatus: "failed" as const, bookingStatus: "cancelled" as const, notificationMessage: reason };
    globalBookingsMap.set(booking.id, failed);
    return failed;
  }


  /**
   * Books several flats for the same guest and dates as one group: one payment, one voucher.
   * Every flat is checked and held in turn; if any flat cannot be held, the ones already held
   * are released and nothing is charged.
   */
  static async createGroupIntent(data: CreateGroupBookingData): Promise<{
    groupCode: string;
    bookings: BookingRecord[];
    totals: { grossTotal: number; advancePayable: number; balanceDueOnArrival: number };
    advancePayablePaise: number;
  }> {
    const items = data.items;
    if (!Array.isArray(items) || items.length < 2 || items.length > MAX_CART_FLATS) {
      throw new Error(`Choose between 2 and ${MAX_CART_FLATS} flats for a combined booking.`);
    }

    // Same branch rule
    const branchSlugs = new Set<string>();
    for (const slug of new Set(items.map((item) => item.slug))) {
      const unit = await InventoryService.getAuthoritativeUnitBySlug(slug);
      branchSlugs.add(unit.branchSlug || "moghal-pura");
    }
    if (branchSlugs.size > 1) {
      throw new Error("Flats in one combined booking must be at the same branch. Choose one branch or book them separately.");
    }

    const held: BookingRecord[] = [];
    const releaseHeld = async (reason: string) => {
      for (const booking of held) {
        await this.markPaymentFailed(booking.id, reason).catch(() => undefined);
      }
    };

    try {
      for (const [index, item] of items.entries()) {
        const { booking } = await this.createBookingIntent({
          unitId: item.slug,
          checkInDate: data.checkInDate,
          checkOutDate: data.checkOutDate,
          adultsCount: item.adults,
          kidsCount: item.kids,
          stayPurpose: data.stayPurpose,
          selectedAddons: index === 0 ? data.selectedAddons : [],
          memberCode: data.memberCode,
          guest: data.guest,
        });
        held.push(booking);
      }
    } catch (error: unknown) {
      await releaseHeld("Combined booking could not be completed; no payment was attempted.");
      const reason = error instanceof Error ? error.message : "A flat could not be held.";
      throw new Error(`${reason} Nothing was charged.`);
    }

    // The first flat's code names the whole group
    const groupCode = held[0].bookingCode;
    const { error } = await createAdminClient()
      .from("bookings")
      .update({ group_code: groupCode })
      .in("id", held.map((booking) => booking.id));
    if (error) {
      await releaseHeld("Combined booking could not be saved; no payment was attempted.");
      throw new Error("Combined booking is not available yet. Please book the flats one at a time, or message us on WhatsApp.");
    }
    held.forEach((booking) => {
      booking.groupCode = groupCode;
      globalBookingsMap.set(booking.id, booking);
    });

    const totals = held.reduce(
      (sum, booking) => ({
        grossTotal: sum.grossTotal + booking.pricing.grossTotal,
        advancePayable: sum.advancePayable + booking.pricing.advancePayable,
        balanceDueOnArrival: sum.balanceDueOnArrival + booking.pricing.balanceDueOnArrival,
      }),
      { grossTotal: 0, advancePayable: 0, balanceDueOnArrival: 0 }
    );

    return { groupCode, bookings: held, totals, advancePayablePaise: totals.advancePayable * 100 };
  }

  /** Reads a group fresh from the database (never the per-instance cache), first flat first. */
  static async getBookingsByGroup(groupCode: string): Promise<BookingRecord[]> {
    const { data, error } = await createAdminClient()
      .from("bookings")
      .select("*")
      .eq("group_code", groupCode.trim().toUpperCase())
      .order("created_at", { ascending: true });
    if (error || !data) return [];
    const records = data.map((row) => mapDbRowToBookingRecord(row));
    records.forEach((record) => globalBookingsMap.set(record.id, record));
    return records.sort((a, b) => (a.bookingCode === groupCode ? -1 : b.bookingCode === groupCode ? 1 : 0));
  }

  /** Confirms the single payment for a whole group; safe to call again (callback plus webhook). */
  static async confirmGroupPayment(
    data: { groupCode: string; orderId: string; paymentId: string; signature?: string },
    trustedWebhook = false
  ): Promise<BookingRecord[]> {
    const bookings = await this.getBookingsByGroup(data.groupCode);
    if (bookings.length === 0) throw new Error("Combined booking not found.");

    return this.settleCapturedPayment(bookings, data.orderId, data.paymentId, data.signature, trustedWebhook);
  }

  /** Releases every unpaid flat of a group (payment cancelled or failed). */
  static async markGroupFailed(groupCode: string, reason?: string): Promise<void> {
    const bookings = await this.getBookingsByGroup(groupCode);
    for (const booking of bookings) {
      if (booking.paymentStatus !== "pending") continue;
      await this.markPaymentFailed(booking.id, reason).catch(() => undefined);
    }
  }

  /**
   * Updates booking balance collection status or reservation status
   */
  static async updateBooking(
    id: string,
    updates: {
      balanceCollected?: boolean;
      bookingStatus?: BookingRecord["bookingStatus"];
      paymentStatus?: BookingRecord["paymentStatus"];
    }
  ): Promise<BookingRecord> {
    const booking = await this.getBooking(id);
    if (!booking) {
      throw new Error(`Booking ${id} not found.`);
    }

    if (updates.balanceCollected === true) {
      if (booking.bookingStatus === "cancelled" || updates.bookingStatus === "cancelled") {
        throw new Error("Cancelled bookings cannot be marked as balance collected.");
      }
      if (
        booking.paymentStatus === "failed" ||
        booking.paymentStatus === "refunded" ||
        booking.paymentStatus === "pending"
      ) {
        throw new Error("Only bookings with a confirmed advance payment can have arrival balance collected.");
      }
    }

    const nextBooking: BookingRecord = { ...booking };
    if (updates.balanceCollected !== undefined) {
      nextBooking.balanceCollected = updates.balanceCollected;
      if (updates.balanceCollected && nextBooking.bookingStatus === "confirmed") {
        nextBooking.bookingStatus = "checked_in";
      }
      if (updates.balanceCollected && nextBooking.paymentStatus === "advance_paid" && updates.paymentStatus === undefined) {
        nextBooking.paymentStatus = "fully_paid";
      }
    }
    if (updates.bookingStatus !== undefined) {
      nextBooking.bookingStatus = updates.bookingStatus;
    }
    if (updates.paymentStatus !== undefined) {
      nextBooking.paymentStatus = updates.paymentStatus;
    }

    if (isTestIsolatedStore) {
      globalBookingsMap.set(nextBooking.id, nextBooking);
      return nextBooking;
    }

    const supabase = createAdminClient();
    const dbUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.balanceCollected !== undefined) dbUpdates.balance_collected = nextBooking.balanceCollected;
    if (nextBooking.bookingStatus) dbUpdates.booking_status = nextBooking.bookingStatus;
    if (nextBooking.paymentStatus) dbUpdates.payment_status = nextBooking.paymentStatus;

    const { data, error } = await supabase
      .from("bookings")
      .update(dbUpdates)
      .eq("id", booking.id)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error("Could not update booking in database. Please try again.");
    }

    const updatedRecord = mapDbRowToBookingRecord(data);
    globalBookingsMap.set(updatedRecord.id, updatedRecord);
    return updatedRecord;
  }

  /**
   * Lists all bookings with dynamic search, date, and status filters
   */
  static async listBookings(filters?: {
    status?: string;
    query?: string;
    date?: string;
    limit?: number;
  }): Promise<BookingRecord[]> {
    if (isTestIsolatedStore) {
      let testList = Array.from(globalBookingsMap.values());
      if (filters?.status && filters.status !== "all") {
        testList = testList.filter((b) => b.bookingStatus === filters.status);
      }
      if (filters?.date) {
        testList = testList.filter((b) => b.checkInDate === filters.date);
      }
      if (filters?.query) {
        const q = filters.query.toLowerCase().trim();
        testList = testList.filter(
          (b) =>
            b.bookingCode.toLowerCase().includes(q) ||
            b.guest.fullName.toLowerCase().includes(q) ||
            b.guest.phone.includes(q) ||
            b.guest.email.toLowerCase().includes(q) ||
            b.unitId.toLowerCase().includes(q)
        );
      }
      return filters?.limit ? testList.slice(0, filters.limit) : testList;
    }

    const supabase = createAdminClient();
    let query = supabase.from("bookings").select("*").order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "all") {
      query = query.eq("booking_status", filters.status);
    }
    if (filters?.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
      query = query.eq("check_in_date", filters.date);
    }
    if (filters?.query && filters.query.trim()) {
      const safe = filters.query.trim().replace(/[,%()]/g, " ");
      query = query.or(
        `booking_code.ilike.%${safe}%,guest_name.ilike.%${safe}%,guest_phone.ilike.%${safe}%,guest_email.ilike.%${safe}%,unit_id.ilike.%${safe}%`
      );
    }
    if (filters?.limit && Number.isFinite(filters.limit) && filters.limit > 0) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error("Could not load bookings from database.");
    }

    const records = (data || []).map(mapDbRowToBookingRecord);
    for (const r of records) {
      globalBookingsMap.set(r.id, r);
    }
    return records;
  }

  /**
   * Calculates live KPIs for Admin Dashboard (Asia/Kolkata timezone, active paid bookings only)
   */
  static async getAdminStats(): Promise<DashboardStats> {
    const today = hyderabadTodayFormatter.format(new Date());
    const allBookings = await this.listBookings();

    let todayArrivals = 0;
    let activeOccupancies = 0;
    let totalAdvanceCollected = 0;
    let pendingBalanceDue = 0;
    let activeBookingsCount = 0;

    for (const b of allBookings) {
      const isPaid = b.paymentStatus === "advance_paid" || b.paymentStatus === "fully_paid";
      const isActiveStatus =
        b.bookingStatus === "confirmed" ||
        b.bookingStatus === "checked_in" ||
        b.bookingStatus === "completed";

      if (!isPaid || !isActiveStatus) continue;
      activeBookingsCount++;

      // Arrivals today (exclude completed checkouts)
      if (b.checkInDate === today && b.bookingStatus !== "completed") {
        todayArrivals++;
      }

      // Active occupancies (currently checked in or staying today, excluding already completed)
      if (b.bookingStatus !== "completed" && today >= b.checkInDate && today < b.checkOutDate) {
        activeOccupancies++;
      }

      // 20% advance collected (or 100% if fully_paid)
      totalAdvanceCollected += b.pricing.advancePayable;

      // Pending 80% due on arrival
      if (!b.balanceCollected && b.paymentStatus !== "fully_paid") {
        pendingBalanceDue += b.pricing.balanceDueOnArrival;
      }
    }

    const units = await InventoryService.getAllUnits();
    const totalCapacityUnits = units.reduce((acc, u) => acc + (u.totalUnits || 1), 0);
    const occupancyRate = totalCapacityUnits > 0
      ? Math.min(100, Math.round((activeOccupancies / totalCapacityUnits) * 100))
      : 0;

    return {
      todayArrivals,
      activeOccupancies,
      totalCapacityUnits,
      totalAdvanceCollected,
      pendingBalanceDue,
      occupancyRate,
      totalBookings: activeBookingsCount,
    };
  }

  /**
   * Filter bookings for a specific guest by phone or email
   */
  static async getBookingsByGuest(filter: { email?: string; phone?: string }): Promise<BookingRecord[]> {
    if (isTestIsolatedStore) {
      return Array.from(globalBookingsMap.values()).filter((booking) => matchesGuestIdentity(filter, booking.guest));
    }

    const { data, error } = await createAdminClient().rpc("list_bookings_by_verified_contact", {
      p_email: filter.email?.trim().toLowerCase() || null,
      p_phone: normalizeGuestPhone(filter.phone) || null,
    });
    if (error) throw new Error("Could not load reservations for this account.");
    return (data as Record<string, unknown>[]).map(mapDbRowToBookingRecord);
  }

  /**
   * Reset store (for testing purposes)
   */
  static resetStoreForTesting(): void {
    isTestIsolatedStore = true;
    globalBookingsMap.clear();
  }

}



export async function getAdminDashboardStats(): Promise<DashboardStats> {
  return BookingService.getAdminStats();
}

