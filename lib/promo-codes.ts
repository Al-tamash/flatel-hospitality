/**
 * Flatel Hospitality — Promo Code & Rack-Rate Pricing Engine
 *
 * Keeps net room revenue intact when the 10% WELCOME DEAR promo code is applied:
 *   Net ₹2,000 -> List ₹2,230 -> 10% off (-₹223) -> ₹2,007
 *   Net ₹2,500 -> List ₹2,780 -> 10% off (-₹278) -> ₹2,502
 *   Net ₹3,000 -> List ₹3,340 -> 10% off (-₹334) -> ₹3,006
 *   Net ₹4,000 -> List ₹4,450 -> 10% off (-₹445) -> ₹4,005
 */

export interface PromoCodeDefinition {
  /** Human-readable display code shown in UI banners and booking summary. */
  code: string;
  /** Normalized uppercase alphanumeric code used for matching. */
  normalized: string;
  /** Whole-number discount percentage (e.g. 10 for 10%). */
  discountPercent: number;
  /** Decimal discount rate (e.g. 0.10). */
  discountRate: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

export const WELCOME_PROMO: PromoCodeDefinition = {
  code: "WELCOME DEAR",
  normalized: "WELCOMEDEAR",
  discountPercent: 10,
  discountRate: 0.1,
  titleEn: "Welcome Direct Offer",
  titleAr: "عرض الترحيب المباشر",
  descriptionEn: "10% off your stay on direct bookings",
  descriptionAr: "خصم ١٠٪ على إقامتك عند الحجز المباشر",
};

export const ACTIVE_PROMO_CODES: readonly PromoCodeDefinition[] = [WELCOME_PROMO] as const;

export function normalizePromoCode(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function resolvePromoCode(raw: string | null | undefined): PromoCodeDefinition | null {
  const normalized = normalizePromoCode(raw);
  if (!normalized) return null;
  return ACTIVE_PROMO_CODES.find((promo) => promo.normalized === normalized) ?? null;
}

/**
 * Computes the list/rack rate per night from the net room rate so that applying
 * the 10% WELCOME DEAR discount lands cleanly on the target net rate.
 */
export function getPromoListPricePerNight(netPricePerNight: number): number {
  if (!Number.isFinite(netPricePerNight) || netPricePerNight <= 0) return 0;
  return Math.ceil(netPricePerNight / (1 - WELCOME_PROMO.discountRate) / 10) * 10;
}
