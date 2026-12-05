import { BOOKING_POLICY, ROOM_TYPES, WHATSAPP_CONFIG, formatPrice } from "@/lib/constants";

/**
 * Homepage Promotion Banner Configuration
 * Single place to toggle or update seasonal offers (Long Stay, Ramadan, Wedding, Medical).
 * All rates and discounts are derived from lib/constants.ts so they never drift from booking logic.
 */

const STARTING_PRICE = formatPrice(ROOM_TYPES[0].defaultPrice ?? 2000);
const { WEEKLY, BIWEEKLY, MONTHLY } = BOOKING_POLICY.DURATION_DISCOUNTS;
const ADVANCE_PERCENT = BOOKING_POLICY.ADVANCE_PAYMENT_PERCENTAGE;

export interface PromoBannerContent {
  sectionLabel: string;
  headlineLead: string;
  headlineAccent: string;
  summary: string;
  ctaPrimary: string;
  ctaSecondary: string;
  whatsappUrl: string;
  propertiesHref: string;
  imageSrc: string;
  imageAlt: string;
}

export const PROMO_BANNER_CONFIG = {
  /** Flip to false to hide the homepage promotion banner cleanly without code changes. */
  enabled: true,
  imageSrc: "/images/promo-direct-stay-banner.jpg",
} as const;

const EN: PromoBannerContent = {
  sectionLabel: "Extended stay offer",
  headlineLead: "Stay longer, save up to",
  headlineAccent: `${MONTHLY.discountPercent}%`,
  summary: `Save ${WEEKLY.discountPercent}% on ${WEEKLY.minNights}+ nights, ${BIWEEKLY.discountPercent}% on ${BIWEEKLY.minNights}+ nights, and ${MONTHLY.discountPercent}% on ${MONTHLY.minNights}+ nights across our 1 to 4 BHK Hyderabad Flatels, starting at ${STARTING_PRICE} a night with ${ADVANCE_PERCENT}% advance.`,
  ctaPrimary: "Explore Flatels",
  ctaSecondary: "WhatsApp Us",
  whatsappUrl: WHATSAPP_CONFIG.getUrl(
    "Hello Flatel Hospitality, I saw your extended stay offer (up to 25% off) on the website. Please share availability and rates."
  ),
  propertiesHref: "/properties",
  imageSrc: PROMO_BANNER_CONFIG.imageSrc,
  imageAlt: "Furnished Flatel residence living room overlooking Hyderabad at sunset",
};

const AR: PromoBannerContent = {
  sectionLabel: "عرض الإقامة الطويلة من فلاتيل",
  headlineLead: "أقِم لفترة أطول، ووفّر حتى",
  headlineAccent: `${MONTHLY.discountPercent}٪`,
  summary: `وفّر ${WEEKLY.discountPercent}٪ لـ ${WEEKLY.minNights}+ ليالٍ، و${BIWEEKLY.discountPercent}٪ لـ ${BIWEEKLY.minNights}+ ليلة، و${MONTHLY.discountPercent}٪ لـ ${MONTHLY.minNights}+ ليلة في شقق فلاتيل بحيدر أباد، ابتداءً من ${STARTING_PRICE} لليلة بعربون ${ADVANCE_PERCENT}٪ فقط.`,
  ctaPrimary: "استكشف الشقق",
  ctaSecondary: "تواصل عبر واتساب",
  whatsappUrl: WHATSAPP_CONFIG.getUrl(
    "مرحباً ضيافة فلاتيل، شاهدت عرض الإقامة الطويلة (خصم حتى ٢٥٪) على الموقع. يرجى مشاركة التوفر والأسعار."
  ),
  propertiesHref: "/ar/properties",
  imageSrc: PROMO_BANNER_CONFIG.imageSrc,
  imageAlt: "غرفة معيشة فاخرة في شقق فلاتيل تطل على حيدر أباد عند الغروب",
};

export function getPromoBannerContent(locale: "en" | "ar"): PromoBannerContent {
  return locale === "ar" ? AR : EN;
}
