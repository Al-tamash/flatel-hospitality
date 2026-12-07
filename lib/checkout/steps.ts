import type { Locale } from "@/lib/i18n";

export type CheckoutStep = 1 | 2 | 3;

export interface Step1ValidationInput {
  areDatesValid: boolean;
  availabilityStatus: "idle" | "checking" | "available" | "booked";
  isOverCapacity: boolean;
  adultsCount: number;
  kidsCount: number;
  hasRoom: boolean;
}

export interface Step2ValidationInput {
  fullName: string;
  email: string;
  phone: string;
}

export interface Step3ValidationInput {
  agreeTerms: boolean;
}

/** Validates Step 1 (dates, availability, property, and guest capacity). */
export function validateCheckoutStep1(
  input: Step1ValidationInput,
  locale: Locale = "en"
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.areDatesValid) {
    errors.dates =
      locale === "ar"
        ? "يرجى اختيار تواريخ وصول ومغادرة صحيحة."
        : "Choose valid check-in and check-out dates before continuing.";
  } else if (input.availabilityStatus === "booked") {
    errors.dates =
      locale === "ar"
        ? "هذه الشقة محجوزة في التواريخ المختارة. يرجى اختيار تواريخ أخرى."
        : "This residence is booked for the selected dates. Please choose other dates.";
  }

  if (!input.hasRoom || input.adultsCount < 1 || input.kidsCount < 0 || input.isOverCapacity) {
    errors.booking =
      locale === "ar"
        ? "يرجى التحقق من الشقة وعدد الضيوف المختار."
        : "Review your property and guest selection.";
  }

  return errors;
}

/** Validates Step 2 (guest contact fields). */
export function validateCheckoutStep2(
  input: Step2ValidationInput,
  locale: Locale = "en"
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 3) {
    errors.fullName =
      locale === "ar"
        ? "يرجى إدخال الاسم الكامل (٣ أحرف على الأقل)."
        : "Enter your full name (at least 3 characters).";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email =
      locale === "ar"
        ? "يرجى إدخال بريد إلكتروني صحيح."
        : "Enter a valid email address.";
  }

  const cleanPhone = input.phone.replace(/[^0-9+]/g, "");
  if (!cleanPhone || cleanPhone.replace(/\D/g, "").length < 8) {
    errors.phone =
      locale === "ar"
        ? "يرجى كتابة رمز الدولة ورقم جوال صالح."
        : "Include your country code and a valid mobile number.";
  }

  return errors;
}

/** Validates Step 3 (terms acknowledgement). */
export function validateCheckoutStep3(
  input: Step3ValidationInput,
  locale: Locale = "en"
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.agreeTerms) {
    errors.terms =
      locale === "ar"
        ? "يرجى الموافقة على شروط الإلغاء والدفع للمتابعة."
        : "Please acknowledge the cancellation and payment terms.";
  }
  return errors;
}

/** Returns the earliest wizard step containing any validation error, or null when valid. */
export function getFirstErrorStep(errors: Record<string, string>): CheckoutStep | null {
  if (errors.dates || errors.booking) return 1;
  if (errors.fullName || errors.phone || errors.email) return 2;
  if (errors.terms) return 3;
  return null;
}
