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
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  sublinePrimary: string;
  sublineSecondary: string;
  ctaPrimary: string;
  ctaSecondary: string;
  footnote: string;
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
  eyebrow: "FLATEL DIRECT STAY OFFER",
  headlineLead: "STAY LONGER,",
  headlineAccent: `SAVE UP TO ${MONTHLY.discountPercent}%`,
  sublinePrimary: `1 TO 4 BHK FURNISHED FLATS IN HYDERABAD · STARTING FROM ${STARTING_PRICE} / NIGHT*`,
  sublineSecondary: `${WEEKLY.discountPercent}% OFF ${WEEKLY.minNights}+ NIGHTS · ${BIWEEKLY.discountPercent}% OFF ${BIWEEKLY.minNights}+ NIGHTS · ${MONTHLY.discountPercent}% OFF ${MONTHLY.minNights}+ NIGHTS · CONFIRM WITH ${ADVANCE_PERCENT}% ADVANCE`,
  ctaPrimary: "CHAT ON WHATSAPP",
  ctaSecondary: "Browse Flats",
  footnote:
    "*Long-stay discounts apply automatically on direct bookings. Discounts do not stack with promo codes or membership rates — the highest eligible discount applies.",
  whatsappUrl: WHATSAPP_CONFIG.getUrl(
    "Hello Flatel Hospitality, I saw your direct stay offer (up to 25% off on extended stays) on the website. Please share availability and rates."
  ),
  propertiesHref: "/properties",
  imageSrc: PROMO_BANNER_CONFIG.imageSrc,
  imageAlt: "Furnished Flatel residence living room overlooking Old City Hyderabad at sunset",
};

const AR: PromoBannerContent = {
  eyebrow: "عرض الحجز المباشر من فلاتيل",
  headlineLead: "أقِم لفترة أطول،",
  headlineAccent: `ووفّر حتى ${MONTHLY.discountPercent}٪`,
  sublinePrimary: `شقق مفروشة من ١ إلى ٤ غرف في حيدر أباد · تبدأ من ${STARTING_PRICE} / ليلة*`,
  sublineSecondary: `خصم ${WEEKLY.discountPercent}٪ لـ ${WEEKLY.minNights}+ ليالٍ · ${BIWEEKLY.discountPercent}٪ لـ ${BIWEEKLY.minNights}+ ليلة · ${MONTHLY.discountPercent}٪ لـ ${MONTHLY.minNights}+ ليلة · تأكيد الحجز بدفعة ${ADVANCE_PERCENT}٪ فقط`,
  ctaPrimary: "تحدث معنا عبر واتساب",
  ctaSecondary: "تصفح الشقق",
  footnote:
    "*تُطبق خصومات الإقامة الطويلة تلقائياً على الحجوزات المباشرة. لا تُجمع الخصومات مع أكواد العروض أو العضوية — يُطبق الخصم الأعلى تلقائياً.",
  whatsappUrl: WHATSAPP_CONFIG.getUrl(
    "مرحباً ضيافة فلاتيل، شاهدت عرض الإقامة المباشرة (خصم حتى ٢٥٪) على الموقع. يرجى مشاركة التوفر والأسعار."
  ),
  propertiesHref: "/ar/properties",
  imageSrc: PROMO_BANNER_CONFIG.imageSrc,
  imageAlt: "غرفة معيشة فاخرة في شقق فلاتيل تطل على حيدر أباد عند الغروب",
};

export function getPromoBannerContent(locale: "en" | "ar"): PromoBannerContent {
  return locale === "ar" ? AR : EN;
}
