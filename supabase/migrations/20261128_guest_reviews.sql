-- ============================================================================
-- FLATEL HOSPITALITY — GUEST RATINGS & REVIEWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.guest_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_slug VARCHAR(50) NOT NULL,
    unit_slug VARCHAR(50) DEFAULT NULL,
    guest_name VARCHAR(120) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    booking_code VARCHAR(30) DEFAULT NULL,
    verified_stay BOOLEAN NOT NULL DEFAULT FALSE,
    is_approved BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guest_reviews_branch ON public.guest_reviews(branch_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_guest_reviews_unit ON public.guest_reviews(unit_slug, created_at DESC);
