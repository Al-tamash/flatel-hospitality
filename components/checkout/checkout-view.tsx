"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getRoomById, ALL_MASTER_ADDONS, type RoomDetail } from "@/lib/mock-rooms";
import { getBranchBySlug, BRAND_NAME } from "@/lib/constants";
import { calculateFlatelPrice, type FareCalculationResult } from "@/lib/pricing";
import { WELCOME_PROMO, getPromoListPricePerNight, resolvePromoCode } from "@/lib/promo-codes";
import { PromoCodeBox } from "@/components/booking/promo-code-box";
import { PurposeServices } from "@/components/rooms/purpose-services";
import { pruneAddonsForPurpose, type PurposeId } from "@/lib/purpose/purpose-services";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getLocalizedRoom } from "@/lib/i18n/room-localizer";
import { ARABIC_ADDONS_TRANSLATION } from "@/components/rooms/booking-sidebar";
import { ARABIC_BRANCH_OVERLAYS } from "@/components/branch-hub";
import {
  loadRazorpayScript,
  type RazorpayCheckoutOptions,
  type RazorpaySuccessResponse,
  type RazorpayFailureResponse,
} from "@/lib/razorpay/load-script";
import { MEMBER_ID_STORAGE_KEY } from "@/components/membership/join-form";
import { GroupCheckoutView } from "@/components/checkout/group-checkout-view";
import { MobileStickyPayBar, MobileWizardHeader } from "@/components/checkout/mobile-wizard-chrome";
import { isGroupCart, parseCart } from "@/lib/booking/cart";
import { BRAND_HEX } from "@/lib/design-tokens";
import {
  type CheckoutStep,
  getFirstErrorStep,
  validateCheckoutStep1,
  validateCheckoutStep2,
  validateCheckoutStep3,
} from "@/lib/checkout/steps";

const EMPTY_FARE: FareCalculationResult = {
  nights: 0,
  standardBaseRent: 0,
  discountRate: 0,
  discountSource: null,
  baseRentDiscount: 0,
  baseRent: 0,
  extraAdults: 0,
  extraGuestsTotal: 0,
  addonsTotal: 0,
  grossTotal: 0,
  flatAdvance: 0,
  servicesPrepaid: 0,
  advancePayable: 0,
  balanceDueOnArrival: 0,
};

type CheckoutDraft = {
  fullName?: string;
  email?: string;
  phone?: string;
  specialRequests?: string;
  isInternational?: boolean;
  agreeTerms?: boolean;
};

const formatMoney = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const formatStayDate = (date: string, loc: Locale = "en") => {
  if (!date) return loc === "ar" ? "اختر التاريخ" : "Select date";
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return loc === "ar" ? "اختر التاريخ" : "Select date";
  return new Intl.DateTimeFormat(loc === "ar" ? "ar-EG" : "en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
};

function getNights(checkIn: string, checkOut: string) {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysToYmd(ymd: string, days: number): string {
  const parsed = Date.parse(`${ymd}T12:00:00Z`);
  if (!Number.isFinite(parsed)) return ymd;
  const next = new Date(parsed + days * 86_400_000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, "0");
  const d = String(next.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface CheckoutViewProps {
  locale?: Locale;
  paymentGatewayConfigured?: boolean;
}

function SingleCheckoutView({ locale = "en", paymentGatewayConfigured = true }: CheckoutViewProps) {
  const dict = getDictionary(locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, openAuthModal } = useAuth();
  const basePath = locale === "ar" ? "/ar" : "";

  const propertySlug = searchParams.get("property") || searchParams.get("roomId") || "";
  const checkInParam = searchParams.get("checkIn") || "";
  const checkOutParam = searchParams.get("checkOut") || "";
  const adultsParam = Number.parseInt(searchParams.get("adults") || "2", 10);
  const kidsParam = Number.parseInt(searchParams.get("kids") || searchParams.get("children") || "0", 10);
  const rawPurpose = searchParams.get("purpose");
  const purposeParam:
    | "medical"
    | "wedding"
    | "tourism"
    | "corporate"
    | "family"
    | "accommodation_only" =
    rawPurpose && ["medical", "wedding", "tourism", "corporate", "family"].includes(rawPurpose)
      ? (rawPurpose as "medical" | "wedding" | "tourism" | "corporate" | "family")
      : "accommodation_only";
  const addonsParam = searchParams.get("addons") || "";
  const promoParam = searchParams.get("promo");
  const initialAdults = Number.isFinite(adultsParam) && adultsParam >= 1 ? adultsParam : 2;
  const initialKids = Number.isFinite(kidsParam) && kidsParam >= 0 ? kidsParam : 0;
  const hasExplicitDates = getNights(checkInParam, checkOutParam) > 0;
  const hasExplicitPurpose = Boolean(rawPurpose && ["medical", "wedding", "tourism", "corporate", "family", "accommodation_only"].includes(rawPurpose));

  const [checkInDate, setCheckInDate] = React.useState(checkInParam);
  const [checkOutDate, setCheckOutDate] = React.useState(checkOutParam);
  const [todayYmd, setTodayYmd] = React.useState("");
  const [datesDefaulted, setDatesDefaulted] = React.useState(false);
  const [datesEditorOpen, setDatesEditorOpen] = React.useState(!hasExplicitDates);
  const [adultsCount, setAdultsCount] = React.useState(initialAdults);
  const [kidsCount, setKidsCount] = React.useState(initialKids);
  const [purpose, setPurpose] = React.useState<PurposeId | "accommodation_only">(purposeParam);
  const [servicesEditorOpen, setServicesEditorOpen] = React.useState(!hasExplicitPurpose);
  const [availabilityStatus, setAvailabilityStatus] = React.useState<"idle" | "checking" | "available" | "booked">("idle");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      const today = formatLocalYmd(new Date());
      setTodayYmd(today);
      if (!checkInParam || !checkOutParam || getNights(checkInParam, checkOutParam) <= 0) {
        setCheckInDate(today);
        setCheckOutDate(addDaysToYmd(today, 1));
        setDatesDefaulted(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkInParam, checkOutParam]);

  const nights = getNights(checkInDate, checkOutDate);
  const areDatesValid = nights > 0;

  const [room, setRoom] = React.useState<RoomDetail | null>(() =>
    propertySlug ? getRoomById(propertySlug) || null : null
  );

  React.useEffect(() => {
    let isMounted = true;
    if (!propertySlug) return;
    fetch("/api/inventory")
      .then((response) => response.json())
      .then((data) => {
        if (!isMounted || !data.success || !Array.isArray(data.units)) return;
        const clean = propertySlug.trim().toLowerCase();
        const found = data.units.find(
          (unit: RoomDetail) =>
            unit.slug.toLowerCase() === clean ||
            unit.id.toLowerCase() === clean ||
            unit.aliases?.some((alias: string) => alias.toLowerCase() === clean)
        );
        if (found) setRoom(found);
      })
      .catch((error) => console.warn("Failed to refresh live unit inventory:", error));
    return () => {
      isMounted = false;
    };
  }, [propertySlug]);

  const branch = room?.branchSlug ? getBranchBySlug(room.branchSlug) : undefined;
  const [activeAddonIds, setActiveAddonIds] = React.useState<string[]>(() =>
    addonsParam ? addonsParam.split(",").filter(Boolean) : []
  );

  const handleSelectPurpose = (next: PurposeId | "accommodation_only") => {
    setPurpose(next);
    setActiveAddonIds((current) => pruneAddonsForPurpose(current, next));
  };

  const handleToggleAddon = (id: string) => {
    setActiveAddonIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const maxAllowedAdults = room?.maxAdults ?? 12;
  const maxAllowedChildren = room?.maxChildren ?? 6;
  const isOverCapacity = Boolean(room && (adultsCount > maxAllowedAdults || kidsCount > maxAllowedChildren));

  React.useEffect(() => {
    if (!room?.slug || !areDatesValid) return;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) setAvailabilityStatus("checking");
    });
    const q = new URLSearchParams({
      unitId: room.slug,
      checkIn: checkInDate,
      checkOut: checkOutDate,
    });
    fetch(`/api/bookings/availability?${q.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { success?: boolean; available?: boolean }) => {
        if (controller.signal.aborted) return;
        setAvailabilityStatus(data.success && data.available === false ? "booked" : "available");
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailabilityStatus("idle");
      });
    return () => controller.abort();
  }, [room?.slug, checkInDate, checkOutDate, areDatesValid]);

  const effectiveAvailability = room?.slug && areDatesValid ? availabilityStatus : "idle";

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [specialRequests, setSpecialRequests] = React.useState("");
  const [mobileStep, setMobileStep] = React.useState<CheckoutStep>(1);
  const [maxReachedStep, setMaxReachedStep] = React.useState<CheckoutStep>(1);
  const [specialRequestsOpen, setSpecialRequestsOpen] = React.useState(false);
  const [memberIdOpen, setMemberIdOpen] = React.useState(false);
  const [isInternational, setIsInternational] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(false);
  const [formRestored, setFormRestored] = React.useState(false);
  const [memberCode, setMemberCode] = React.useState("");
  const [memberCheck, setMemberCheck] = React.useState<{ status: "idle" | "checking" | "error"; message?: string }>({ status: "idle" });
  const [appliedMember, setAppliedMember] = React.useState<{ code: string; name: string; percent: number; email: string; phone: string } | null>(null);
  const [appliedPromoCode, setAppliedPromoCode] = React.useState<string | null>(() => {
    if (promoParam === "none") return null;
    const resolved = resolvePromoCode(promoParam);
    return resolved ? resolved.code : WELCOME_PROMO.code;
  });
  const draftRef = React.useRef<CheckoutDraft>({});
  const formStorageKey = `flatel-checkout:guest-details:${propertySlug || "missing-property"}`;

  const persistDraft = React.useCallback((patch: Partial<CheckoutDraft>) => {
    draftRef.current = { ...draftRef.current, ...patch };
    try {
      sessionStorage.setItem(formStorageKey, JSON.stringify(draftRef.current));
    } catch {
      // Checkout remains usable if session storage is unavailable.
    }
  }, [formStorageKey]);

  React.useEffect(() => {
    const restoredForm: CheckoutDraft | null = (() => {
      try {
        const saved = sessionStorage.getItem(formStorageKey);
        return saved ? (JSON.parse(saved) as CheckoutDraft) : null;
      } catch {
        // Ignore unavailable or malformed tab-local form state.
        return null;
      }
    })();
    const timer = window.setTimeout(() => {
      if (restoredForm) {
        draftRef.current = restoredForm;
        setFullName(restoredForm.fullName || "");
        setEmail(restoredForm.email || "");
        setPhone(restoredForm.phone || "");
        setSpecialRequests(restoredForm.specialRequests || "");
        if (restoredForm.specialRequests?.trim()) setSpecialRequestsOpen(true);
        setIsInternational(Boolean(restoredForm.isInternational));
        setAgreeTerms(Boolean(restoredForm.agreeTerms));
      }
      setFormRestored(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [formStorageKey]);

  // A member who just joined has their ID saved on this device: offer it here.
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(MEMBER_ID_STORAGE_KEY);
        if (saved) setMemberCode(saved);
      } catch {
        // Storage unavailable; the guest can type the ID.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (!formRestored || !user) return;
    const timer = window.setTimeout(() => {
      if (!fullName && user.fullName) {
        setFullName(user.fullName);
        persistDraft({ fullName: user.fullName });
      }
      if (!email && user.email && !user.email.includes("@guest.flatel.in")) {
        setEmail(user.email);
        persistDraft({ email: user.email });
      }
      if (!phone && user.phone) {
        setPhone(user.phone);
        persistDraft({ phone: user.phone });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [formRestored, user, fullName, email, phone, persistDraft]);

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [paymentOpen, setPaymentOpen] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const editUrl = React.useMemo(() => {
    const params = new URLSearchParams();
    if (checkInDate) params.set("checkIn", checkInDate);
    if (checkOutDate) params.set("checkOut", checkOutDate);
    params.set("adults", String(adultsCount));
    if (kidsCount > 0) params.set("kids", String(kidsCount));
    if (purpose !== "accommodation_only") params.set("purpose", purpose);
    if (activeAddonIds.length) params.set("addons", activeAddonIds.join(","));
    return `${basePath}/properties/${room?.slug || propertySlug}?${params.toString()}`;
  }, [basePath, checkInDate, checkOutDate, adultsCount, kidsCount, purpose, activeAddonIds, room?.slug, propertySlug]);

  const selectedAddonList = React.useMemo(
    () =>
      activeAddonIds.flatMap((id) => {
        const addon = ALL_MASTER_ADDONS.find((item) => item.id === id);
        return addon && typeof addon.price === "number"
          ? [{
              id: addon.id,
              name: addon.name,
              price: addon.price,
              pricingType: addon.pricingType === "per_night" ? ("per_night" as const) : ("per_booking" as const),
            }]
          : [];
      }),
    [activeAddonIds]
  );

  // The member rate only holds for the exact contact details it was verified against.
  const activeMember =
    appliedMember && appliedMember.email === email.trim().toLowerCase() && appliedMember.phone === phone.trim() ? appliedMember : null;

  const activePromo = React.useMemo(() => resolvePromoCode(appliedPromoCode), [appliedPromoCode]);

  const fareResult = React.useMemo(() => {
    if (!room || !areDatesValid || adultsCount < 1 || kidsCount < 0) return EMPTY_FARE;
    try {
      return calculateFlatelPrice({
        nights,
        basePricePerNight: getPromoListPricePerNight(room.basePricePerNight),
        baseAdults: room.baseAdults,
        selectedAdults: adultsCount,
        selectedKids: kidsCount,
        extraPersonFee: room.extraPersonFeePerNight,
        selectedPaidAddons: selectedAddonList.filter((addon) => addon.price > 0),
        promoDiscountRate: activePromo?.discountRate,
        memberDiscountRate: activeMember ? activeMember.percent / 100 : undefined,
      });
    } catch {
      return EMPTY_FARE;
    }
  }, [room, areDatesValid, nights, adultsCount, kidsCount, selectedAddonList, activeMember, activePromo]);

  const handleApplyMember = async () => {
    const code = memberCode.trim();
    if (!code || memberCheck.status === "checking") return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || phone.replace(/\D/g, "").length < 8) {
      setMemberCheck({
        status: "error",
        message: locale === "ar" ? "أدخل بريدك الإلكتروني ورقم جوالك أولاً للتحقق من العضوية." : "Enter your email and mobile number first so we can match your membership.",
      });
      return;
    }
    setMemberCheck({ status: "checking" });
    try {
      const response = await fetch("/api/membership/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, email, phone, stayStart: checkInDate }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success) {
        setAppliedMember(null);
        setMemberCheck({
          status: "error",
          message: locale === "ar" ? "رقم العضوية غير صالح لهذا البريد أو الجوال." : "That Member ID is not valid for this email or mobile number.",
        });
        return;
      }
      setAppliedMember({ code: code.toUpperCase().replace(/\s+/g, ""), name: data.memberName, percent: data.discountPercent, email: email.trim().toLowerCase(), phone: phone.trim() });
      setMemberCheck({ status: "idle" });
    } catch {
      setMemberCheck({ status: "error", message: locale === "ar" ? "تعذر التحقق الآن. حاول مرة أخرى." : "We could not check the Member ID right now. Please try again." });
    }
  };

  const goToMobileStep = React.useCallback((next: CheckoutStep) => {
    setMobileStep(next);
    setMaxReachedStep((prev) => (next > prev ? next : prev));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const runStep1Validation = () =>
    validateCheckoutStep1(
      {
        areDatesValid,
        availabilityStatus: effectiveAvailability,
        isOverCapacity,
        adultsCount,
        kidsCount,
        hasRoom: Boolean(room),
      },
      locale
    );

  const runStep2Validation = () =>
    validateCheckoutStep2({ fullName, email, phone }, locale);

  const handleMobileNext = () => {
    setServerError(null);
    if (mobileStep === 1) {
      const step1Errors = runStep1Validation();
      if (Object.keys(step1Errors).length > 0) {
        setErrors((current) => ({ ...current, ...step1Errors }));
        return;
      }
      setErrors((current) => ({ ...current, dates: "", booking: "" }));
      goToMobileStep(2);
      return;
    }
    if (mobileStep === 2) {
      const step2Errors = runStep2Validation();
      if (Object.keys(step2Errors).length > 0) {
        setErrors((current) => ({ ...current, ...step2Errors }));
        return;
      }
      setErrors((current) => ({ ...current, fullName: "", email: "", phone: "" }));
      goToMobileStep(3);
    }
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {
      ...runStep1Validation(),
      ...runStep2Validation(),
      ...validateCheckoutStep3({ agreeTerms }, locale),
    };
    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, nextErrors };
  };

  const markPendingPaymentFailed = async (bookingId: string, reason: string) => {
    try {
      await fetch("/api/bookings/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, paymentFailed: true, reason }),
      });
    } catch {
      // The user still sees that the booking is unconfirmed if this cleanup request fails.
    }
  };

  const handleVerifyPayment = async (
    bookingId: string,
    orderId: string,
    paymentId: string,
    signature?: string
  ) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await fetch("/api/bookings/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, orderId, paymentId, signature }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Payment verification failed.");
      try {
        sessionStorage.removeItem(formStorageKey);
      } catch {
        // Confirmation does not depend on clearing the tab-local draft.
      }
      const targetUrl = locale === "ar"
        ? (data.bookingCode ? `/ar/booking-confirmation/${data.bookingCode}` : `/ar${data.redirectUrl}`)
        : data.redirectUrl;
      router.push(targetUrl);
    } catch (error: unknown) {
      setServerError(
        error instanceof Error
          ? error.message
          : locale === "ar"
          ? "تعذر التحقق من الدفع. لم يتم تأكيد الحجز."
          : "Payment could not be verified. No booking is confirmed."
      );
      setPaymentOpen(false);
      setIsSubmitting(false);
    }
  };

  const handleProceedToPayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    const isMobileViewport = typeof window !== "undefined" && window.innerWidth < 1024;
    if (isMobileViewport && mobileStep < 3) {
      handleMobileNext();
      return;
    }

    const validation = validateForm();
    if (!validation.valid) {
      const errorStep = getFirstErrorStep(validation.nextErrors);
      if (isMobileViewport && errorStep) {
        goToMobileStep(errorStep);
      }
      return;
    }

    if (isSubmitting || paymentOpen || !room) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId: room.slug,
          checkInDate: checkInDate,
          checkOutDate: checkOutDate,
          adultsCount: adultsCount,
          kidsCount: kidsCount,
          stayPurpose: purpose,
          selectedAddons: selectedAddonList,
          memberCode: activeMember?.code,
          promoCode: activePromo?.normalized,
          guest: { fullName, email, phone, specialRequests, isInternational },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not start your reservation.");

      if (data.mode === "request" || !data.orderId) {
        try {
          sessionStorage.removeItem(formStorageKey);
        } catch {
          // Confirmation does not depend on clearing the tab-local draft.
        }
        const targetUrl = locale === "ar"
          ? (data.bookingCode ? `/ar/booking-confirmation/${data.bookingCode}` : `/ar${data.redirectUrl}`)
          : data.redirectUrl;
        router.push(targetUrl);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        await markPendingPaymentFailed(data.bookingId, "Payment gateway failed to load; no payment was attempted.");
        throw new Error("The secure payment window could not load. No payment was taken and your stay is not confirmed. Please try again.");
      }

      const options: RazorpayCheckoutOptions = {
        key: data.keyId,
        amount: data.advancePayable * 100,
        currency: "INR",
        name: BRAND_NAME,
        description: fareResult.servicesPrepaid > 0
          ? `20% stay advance + services for ${room.title}`
          : `20% Advance Booking Deposit for ${room.title}`,
        order_id: data.orderId,
        prefill: { name: fullName, email, contact: phone },
        theme: { color: BRAND_HEX.gold },
        modal: {
          ondismiss: () => {
            void markPendingPaymentFailed(data.bookingId, "Payment was cancelled before completion.");
            setPaymentOpen(false);
            setIsSubmitting(false);
            setServerError("Payment was cancelled. Your stay is not confirmed; your details are still here if you want to try again.");
          },
        },
        handler: async (payment: RazorpaySuccessResponse) => {
          await handleVerifyPayment(
            data.bookingId,
            payment.razorpay_order_id,
            payment.razorpay_payment_id,
            payment.razorpay_signature
          );
        },
      };

      const checkout = new window.Razorpay(options);
      checkout.on("payment.failed", (failure: RazorpayFailureResponse) => {
        void markPendingPaymentFailed(data.bookingId, failure.error?.description || "Payment was declined or failed.");
        setPaymentOpen(false);
        setIsSubmitting(false);
        setServerError(failure.error?.description || "Payment failed. No reservation is confirmed. Please try another payment method.");
      });
      setPaymentOpen(true);
      checkout.open();
      setIsSubmitting(false);
    } catch (error: unknown) {
      setServerError(error instanceof Error ? error.message : "An unexpected error occurred. Please try again.");
      setPaymentOpen(false);
      setIsSubmitting(false);
    }
  };

  if (!room) {
    return (
      <div className={cn("mx-auto max-w-2xl px-5 py-20 text-center text-foreground", locale === "ar" && "font-arabic")} dir={locale === "ar" ? "rtl" : "ltr"}>
        <h1 className="font-heading heading-page">{locale === "ar" ? "العقار غير موجود" : "Property not found"}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{locale === "ar" ? "يرجى اختيار شقة قبل المتابعة إلى الدفع." : "Choose a residence before continuing to checkout."}</p>
        <Link href={`${basePath}/properties`} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <ArrowLeft className={cn("h-4 w-4", locale === "ar" && "rotate-180")} /> {locale === "ar" ? "استعراض الشقق والإقامات" : "Browse residences"}
        </Link>
      </div>
    );
  }

  const localizedRoom = getLocalizedRoom(room, locale);
  const propertyImage = room.gallery.find((image) => image.url)?.url;
  const propertyImageAlt = room.gallery.find((image) => image.url)?.alt || `${localizedRoom.title} at Flatel Hospitality`;
  const isBusy = isSubmitting || paymentOpen;
  const selectedPurpose = {
    accommodation_only: locale === "ar" ? "إقامة عادية" : "Standard accommodation",
    medical: locale === "ar" ? "إقامة علاجية (قرب المستشفيات)" : "Medistay",
    wedding: locale === "ar" ? "إقامة مناسبات وأعراس" : "Wedding stay",
    tourism: locale === "ar" ? "إقامة سياحية واستكشاف" : "Wanderer",
    corporate: locale === "ar" ? "إقامة عمل وشركات" : "Corporate stay",
    family: locale === "ar" ? "إجازة عائلية" : "Family stay",
  }[purpose];

  const priceBreakdownContent = (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{locale === "ar" ? "تفاصيل الأسعار" : "Price breakdown"}</h3>
      {!areDatesValid ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {locale === "ar" ? "حدد تواريخ صالحة لعرض الإجمالي وقيمة العربون." : "Choose valid dates to see your total and advance payment."}
        </p>
      ) : (
        <div className="mt-3 space-y-2.5 text-sm">
          <div className="flex justify-between gap-3 text-muted-foreground">
            <span>{locale === "ar" ? `قيمة الإقامة (${nights} ${nights === 1 ? "ليلة" : "ليال"})` : `Stay (${nights} ${nights === 1 ? "night" : "nights"})`}</span>
            <span className="tabular-nums text-foreground">{formatMoney(fareResult.standardBaseRent)}</span>
          </div>
          {fareResult.baseRentDiscount > 0 && (
            <div className="flex justify-between gap-3 text-primary">
              <span>
                {fareResult.discountSource === "member"
                  ? (locale === "ar" ? `سعر العضو (${Math.round(fareResult.discountRate * 100)}%)` : `Member rate (${Math.round(fareResult.discountRate * 100)}%)`)
                  : fareResult.discountSource === "promo"
                    ? (locale === "ar" ? `خصم الرمز الترويجي (${Math.round(fareResult.discountRate * 100)}%)` : `Promo ${appliedPromoCode} (${Math.round(fareResult.discountRate * 100)}% off)`)
                    : (locale === "ar" ? `خصم المدة (${Math.round(fareResult.discountRate * 100)}%)` : `Stay discount (${Math.round(fareResult.discountRate * 100)}%)`)}
              </span>
              <span className="tabular-nums text-success">−{formatMoney(fareResult.baseRentDiscount)}</span>
            </div>
          )}
          {fareResult.extraGuestsTotal > 0 && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{locale === "ar" ? "رسوم النزلاء الإضافيين (بالغون وأطفال)" : "Extra guest charges (adults & children)"}</span>
              <span className="tabular-nums text-foreground">{formatMoney(fareResult.extraGuestsTotal)}</span>
            </div>
          )}
          {fareResult.addonsTotal > 0 && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{locale === "ar" ? "الخدمات المختارة" : "Selected services"}</span>
              <span className="tabular-nums text-foreground">{formatMoney(fareResult.addonsTotal)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline gap-3 border-t border-line-soft pt-3 font-semibold text-foreground">
            <span>
              {locale === "ar" ? "الإجمالي (شامل الضرائب)" : "Total (incl. taxes)"}
            </span>
            <span className="tabular-nums text-base">{formatMoney(fareResult.grossTotal)}</span>
          </div>
          {fareResult.servicesPrepaid > 0 ? (
            <>
              <div className="flex justify-between gap-3 text-foreground">
                <span>{locale === "ar" ? "عربون الإقامة (20%)" : "Stay advance (20%)"}</span>
                <span className="tabular-nums">{formatMoney(fareResult.flatAdvance)}</span>
              </div>
              <div className="flex justify-between gap-3 text-foreground">
                <span>{locale === "ar" ? "الخدمات (تُدفع بالكامل الآن)" : "Services (paid in full now)"}</span>
                <span className="tabular-nums">{formatMoney(fareResult.servicesPrepaid)}</span>
              </div>
              <div className="flex justify-between gap-3 text-foreground">
                <span>{locale === "ar" ? "المستحق الآن" : "Due now"}</span>
                <span className="font-semibold tabular-nums text-primary">{formatMoney(fareResult.advancePayable)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between gap-3 text-foreground">
              <span>{dict.checkout.advanceDueNow}</span>
              <span className="font-semibold tabular-nums text-primary">{formatMoney(fareResult.advancePayable)}</span>
            </div>
          )}
          <div className="flex justify-between gap-3 text-muted-foreground">
            <span>{dict.checkout.balanceDueArrival}</span>
            <span className="tabular-nums">{formatMoney(fareResult.balanceDueOnArrival)}</span>
          </div>
        </div>
      )}
    </div>
  );

  const summaryContent = (
    <>
      <div className="relative h-44 overflow-hidden rounded-xl bg-secondary sm:h-52">
        {propertyImage ? (
          // Inventory images are already part of the property's trusted record.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={propertyImage} alt={propertyImageAlt} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {locale === "ar" ? "صورة الشقة غير متوفرة" : "Residence image unavailable"}
          </div>
        )}
      </div>
      <div className="pt-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-primary">{localizedRoom.type}</p>
        <h2 className="mt-1 font-heading text-foreground heading-sub">{localizedRoom.title}</h2>
        {branch && (
          <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>{(locale === "ar" && room.branchSlug && ARABIC_BRANCH_OVERLAYS[room.branchSlug]?.address) || branch.address}</span>
          </p>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-line-soft py-4 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">{locale === "ar" ? "تسجيل الوصول · ١١ ص - ١ ظ" : "Check-in · 11 AM–1 PM"}</p>
          <p className="mt-1 flex items-center gap-2 text-foreground"><CalendarDays className="h-4 w-4 text-primary" />{formatStayDate(checkInDate, locale)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{locale === "ar" ? "تسجيل المغادرة · ١١ صباحاً" : "Check-out · 11 AM"}</p>
          <p className="mt-1 flex items-center gap-2 text-foreground"><CalendarDays className="h-4 w-4 text-primary" />{formatStayDate(checkOutDate, locale)}</p>
        </div>
        <div className="flex items-center gap-2 text-foreground">
          <Clock3 className="h-4 w-4 text-primary" />
          {areDatesValid
            ? (locale === "ar" ? `${nights} ${nights === 1 ? "ليلة" : "ليال"}` : `${nights} ${nights === 1 ? "night" : "nights"}`)
            : (locale === "ar" ? "يرجى تحديد التواريخ" : "Dates needed")}
        </div>
        <div className="flex items-center gap-2 text-foreground">
          <Users className="h-4 w-4 text-primary" />
          {locale === "ar"
            ? `${adultsCount} بالغين${kidsCount > 0 ? ` · ${kidsCount} أطفال` : ""}`
            : `${adultsCount} ${adultsCount === 1 ? "adult" : "adults"}${kidsCount > 0 ? ` · ${kidsCount} children` : ""}`}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{selectedPurpose}</span>
        <Link href={editUrl} className="min-h-10 inline-flex items-center text-sm font-medium text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {locale === "ar" ? "عرض الشقة" : "View residence"}
        </Link>
      </div>

      <div className="mt-4">
        <PromoCodeBox
          appliedPromoCode={appliedPromoCode}
          onPromoChange={setAppliedPromoCode}
          discountAmount={fareResult.baseRentDiscount}
          discountSource={fareResult.discountSource}
          activeDiscountPercent={Math.round(fareResult.discountRate * 100)}
          locale={locale}
        />
      </div>

      <div className="mt-4 border-t border-line-soft pt-4">
        {priceBreakdownContent}
      </div>

      {selectedAddonList.length > 0 && (
        <div className="mt-4 border-t border-line-soft pt-3">
          <p className="text-xs font-medium text-muted-foreground">{locale === "ar" ? "الخدمات المختارة" : "Selected services"}</p>
          <ul className="mt-2 space-y-2">
            {selectedAddonList.map((addon) => {
              const displayName = (locale === "ar" && ARABIC_ADDONS_TRANSLATION[addon.id]) || addon.name;
              return (
                <li key={addon.id} className="flex items-center justify-between gap-3 text-sm text-foreground">
                  <span className="min-w-0 truncate">{displayName}</span>
                  <span className="shrink-0 tabular-nums">
                    {formatMoney(addon.pricingType === "per_night" ? addon.price * nights : addon.price)}
                    <button type="button" onClick={() => setActiveAddonIds((current) => current.filter((id) => id !== addon.id))} className="ml-3 min-h-10 px-1 text-xs text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" aria-label={`Remove ${displayName}`}>
                      {locale === "ar" ? "إلغاء" : "Remove"}
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-5 border-t border-line-soft pt-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CalendarDays className="h-4 w-4 text-primary" />{dict.checkout.cancellationPolicy}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{dict.checkout.cancellationNotice}</p>
      </div>
    </>
  );

  const fieldClass = (field: string) => cn(
    "mt-2 min-h-12 w-full rounded-lg border bg-secondary px-4 text-base text-foreground placeholder:text-fg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    errors[field] ? "border-rose-400" : "border-border"
  );

  const canSubmitFinal =
    !isBusy &&
    areDatesValid &&
    !isOverCapacity &&
    effectiveAvailability !== "booked" &&
    fareResult.advancePayable > 0;

  return (
    <div className={cn("min-h-screen bg-background text-foreground selection:bg-primary/25 selection:text-foreground", locale === "ar" && "font-arabic")} dir={locale === "ar" ? "rtl" : "ltr"}>
      <MobileWizardHeader
        step={mobileStep}
        maxReachedStep={maxReachedStep}
        onSelectStep={goToMobileStep}
        backHref={editUrl}
        locale={locale}
      />

      <header className="hidden lg:block border-b border-border/70 bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href={basePath || "/"} aria-label="Flatel Hospitality home" className="group flex min-h-11 items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <Image src="/images/flatel-monogram-clean.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 object-contain" />
            <Image src="/images/flatel-logo-clean.png" alt="FLATEL Hospitality" width={140} height={42} className="h-7 w-auto shrink-0 object-contain" />
          </Link>
        </div>
        <nav aria-label="Booking progress" className="border-t border-border/50">
          <ol className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-5 py-3 text-xs sm:px-8 sm:text-sm">
            <li>
              <Link href={editUrl} className="inline-flex min-h-10 items-center gap-2 text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3.5 w-3.5" /></span>
                <span className="hidden sm:inline">{locale === "ar" ? "تفاصيل الإقامة" : "Stay details"}</span>
                <span className="sm:hidden">{locale === "ar" ? "الإقامة" : "Stay"}</span>
              </Link>
            </li>
            <li aria-hidden="true" className="h-px flex-1 bg-gold-deep/70" />
            <li aria-current="step" className="inline-flex min-h-10 items-center gap-2 font-medium text-primary">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">2</span>
              <span className="hidden sm:inline">{locale === "ar" ? "بيانات النزيل" : "Guest details"}</span>
              <span className="sm:hidden">{locale === "ar" ? "النزيل" : "Guest"}</span>
            </li>
            <li aria-hidden="true" className="h-px flex-1 bg-line-strong" />
            <li className="inline-flex min-h-10 items-center gap-2 text-fg-faint">
              <span className="grid h-6 w-6 place-items-center rounded-full border border-line-strong">3</span>
              <span className="hidden sm:inline">{locale === "ar" ? "التأكيد والدفع" : "Confirmation & payment"}</span>
              <span className="sm:hidden">{locale === "ar" ? "التأكيد" : "Confirm"}</span>
            </li>
          </ol>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-8 lg:pb-16 lg:pt-10">
        <div className="hidden lg:block mb-7 max-w-2xl">
          <h1 className="font-heading text-foreground heading-page">{dict.checkout.title}</h1>
          <p className="mt-2 text-base leading-7 text-muted-foreground">{dict.checkout.subtitle}</p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] lg:gap-10">
          <section aria-labelledby="guest-heading" className="min-w-0">
            {serverError && (
              <div role="alert" className="mb-5 flex gap-3 rounded-lg border border-rose-400/50 bg-rose-950/30 p-4 text-sm text-rose-100">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                <div>
                  <p className="font-semibold">
                    {paymentGatewayConfigured
                      ? (locale === "ar" ? "لم يكتمل الدفع" : "Payment not completed")
                      : (locale === "ar" ? "تعذر إرسال الطلب" : "Could not send request")}
                  </p>
                  <p className="mt-1 leading-6">{serverError}</p>
                </div>
              </div>
            )}

            <form
              id="checkout-main-form"
              onSubmit={handleProceedToPayment}
              noValidate
              className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6 lg:p-7"
            >
              {/* STEP 1: STAY DATES, GUESTS & PURPOSE */}
              <div className={cn(mobileStep === 1 ? "block" : "hidden lg:block", "space-y-5")}>
                {/* Mobile Compact Residence Card */}
                <div className="lg:hidden flex items-center gap-3 rounded-xl border border-line-soft bg-surface/80 p-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {propertyImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={propertyImage} alt={propertyImageAlt} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                        {locale === "ar" ? "شقة" : "Flat"}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-primary">{localizedRoom.type}</p>
                    <p className="truncate font-heading text-base font-medium text-foreground">{localizedRoom.title}</p>
                    {branch && (
                      <p className="truncate text-xs text-muted-foreground">
                        {(locale === "ar" && room.branchSlug && ARABIC_BRANCH_OVERLAYS[room.branchSlug]?.address) || branch.address}
                      </p>
                    )}
                  </div>
                  <Link
                    href={editUrl}
                    className="shrink-0 text-xs font-semibold text-primary underline underline-offset-4"
                  >
                    {locale === "ar" ? "عرض" : "View"}
                  </Link>
                </div>

                <div className="rounded-xl border border-line-soft bg-surface/70 p-3.5 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-lg text-foreground">
                        {locale === "ar" ? "تواريخ الإقامة والضيوف" : "Stay dates & guests"}
                      </h2>
                      {!datesEditorOpen && (
                        <p className="hidden lg:block mt-1 text-xs sm:text-sm text-muted-foreground tabular-nums">
                          {formatStayDate(checkInDate, locale)} – {formatStayDate(checkOutDate, locale)}
                          {" · "}
                          {areDatesValid
                            ? (locale === "ar" ? `${nights} ${nights === 1 ? "ليلة" : "ليال"}` : `${nights} ${nights === 1 ? "night" : "nights"}`)
                            : (locale === "ar" ? "تواريخ غير صالحة" : "Invalid dates")}
                          {" · "}
                          {locale === "ar"
                            ? `${adultsCount} بالغين${kidsCount > 0 ? ` · ${kidsCount} أطفال` : ""}`
                            : `${adultsCount} ${adultsCount === 1 ? "adult" : "adults"}${kidsCount > 0 ? ` · ${kidsCount} ${kidsCount === 1 ? "child" : "children"}` : ""}`}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDatesEditorOpen((prev) => !prev)}
                      className="hidden lg:inline-flex items-center min-h-9 px-3 rounded-lg border border-line bg-surface hover:border-gold text-xs font-semibold text-primary transition-colors cursor-pointer"
                    >
                      {datesEditorOpen
                        ? (locale === "ar" ? "تم" : "Done")
                        : (locale === "ar" ? "تعديل" : "Edit")}
                    </button>
                  </div>

                  <div className={cn("space-y-3", datesEditorOpen ? "block" : "block lg:hidden")}>
                    {datesDefaulted && (
                      <p className="text-xs text-muted-foreground">
                        {locale === "ar"
                          ? "تم تحديد الليلة افتراضياً (ليلة واحدة) — يمكنك تعديل التواريخ أدناه."
                          : "Defaulted to tonight (1 night) — adjust dates below if needed."}
                      </p>
                    )}

                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="min-w-0">
                        <label htmlFor="checkout-checkin" className="text-xs font-medium text-muted-foreground">
                          {locale === "ar" ? "تاريخ الوصول" : "Check-in"}
                        </label>
                        <input
                          id="checkout-checkin"
                          type="date"
                          min={todayYmd || undefined}
                          value={checkInDate}
                          onChange={(e) => {
                            const nextIn = e.target.value;
                            setCheckInDate(nextIn);
                            setDatesDefaulted(false);
                            if (nextIn && (!checkOutDate || getNights(nextIn, checkOutDate) <= 0)) {
                              setCheckOutDate(addDaysToYmd(nextIn, 1));
                            }
                            setErrors((current) => ({ ...current, dates: "" }));
                          }}
                          className={cn(fieldClass("dates"), "mt-1 min-h-11 min-w-0 max-w-full px-3 text-sm")}
                        />
                      </div>
                      <div className="min-w-0">
                        <label htmlFor="checkout-checkout" className="text-xs font-medium text-muted-foreground">
                          {locale === "ar" ? "تاريخ المغادرة" : "Check-out"}
                        </label>
                        <input
                          id="checkout-checkout"
                          type="date"
                          min={checkInDate ? addDaysToYmd(checkInDate, 1) : todayYmd || undefined}
                          value={checkOutDate}
                          onChange={(e) => {
                            setCheckOutDate(e.target.value);
                            setDatesDefaulted(false);
                            setErrors((current) => ({ ...current, dates: "" }));
                          }}
                          className={cn(fieldClass("dates"), "mt-1 min-h-11 min-w-0 max-w-full px-3 text-sm")}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="min-w-0 flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-xs font-medium text-foreground">
                            {locale === "ar" ? "البالغون" : "Adults"}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {locale === "ar" ? `حد ${maxAllowedAdults}` : `Max ${maxAllowedAdults}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAdultsCount((v) => Math.max(1, v - 1))}
                            disabled={adultsCount <= 1 || isBusy}
                            aria-label={locale === "ar" ? "تقليل البالغين" : "Decrease adults"}
                            className="h-9 w-9 rounded-lg border border-line bg-surface text-fg hover:border-gold disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums">{adultsCount}</span>
                          <button
                            type="button"
                            onClick={() => setAdultsCount((v) => Math.min(maxAllowedAdults, v + 1))}
                            disabled={adultsCount >= maxAllowedAdults || isBusy}
                            aria-label={locale === "ar" ? "زيادة البالغين" : "Increase adults"}
                            className="h-9 w-9 rounded-lg border border-line bg-surface text-fg hover:border-gold disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="min-w-0 flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary px-3 py-2">
                        <div className="min-w-0">
                          <span className="block text-xs font-medium text-foreground">
                            {locale === "ar" ? "الأطفال" : "Children"}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {locale === "ar" ? `حد ${maxAllowedChildren}` : `Max ${maxAllowedChildren}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setKidsCount((v) => Math.max(0, v - 1))}
                            disabled={kidsCount <= 0 || isBusy}
                            aria-label={locale === "ar" ? "تقليل الأطفال" : "Decrease children"}
                            className="h-9 w-9 rounded-lg border border-line bg-surface text-fg hover:border-gold disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums">{kidsCount}</span>
                          <button
                            type="button"
                            onClick={() => setKidsCount((v) => Math.min(maxAllowedChildren, v + 1))}
                            disabled={kidsCount >= maxAllowedChildren || isBusy}
                            aria-label={locale === "ar" ? "زيادة الأطفال" : "Increase children"}
                            className="h-9 w-9 rounded-lg border border-line bg-surface text-fg hover:border-gold disabled:opacity-40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isOverCapacity && (
                    <p role="alert" className="flex items-center gap-2 rounded-lg border border-rose-400/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                      <span>
                        {locale === "ar"
                          ? `تجاوز الحد المسموح لهذه الشقة (الحد الأقصى ${maxAllowedAdults} بالغين و${maxAllowedChildren} أطفال).`
                          : `Guest count exceeds this residence's limit (max ${maxAllowedAdults} adults, ${maxAllowedChildren} children).`}
                      </span>
                    </p>
                  )}

                  {effectiveAvailability === "booked" && (
                    <p role="alert" className="flex items-center gap-2 rounded-lg border border-rose-400/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                      <span>
                        {locale === "ar"
                          ? "هذه الشقة محجوزة في التواريخ المختارة. يرجى اختيار تواريخ أخرى."
                          : "This residence is already booked for these dates. Please choose different dates."}
                      </span>
                    </p>
                  )}

                  {errors.dates && !isOverCapacity && effectiveAvailability !== "booked" && (
                    <p role="alert" className="text-xs text-rose-300">{errors.dates}</p>
                  )}
                </div>

                {/* Stay purpose & optional services */}
                <div className="border-t border-line-soft pt-4 lg:pt-5">
                  {servicesEditorOpen ? (
                    <>
                      {hasExplicitPurpose && (
                        <div className="mb-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => setServicesEditorOpen(false)}
                            className="min-h-8 px-2.5 rounded-lg border border-line bg-surface hover:border-gold text-xs font-semibold text-primary transition-colors cursor-pointer"
                          >
                            {locale === "ar" ? "إخفاء" : "Done"}
                          </button>
                        </div>
                      )}
                      <PurposeServices
                        selectedPurposeId={purpose}
                        selectedAddonIds={activeAddonIds}
                        onSelectPurpose={handleSelectPurpose}
                        onToggleAddon={handleToggleAddon}
                        compact
                      />
                      {selectedAddonList.length > 0 && (
                        <p className="mt-2.5 text-xs text-muted-foreground">
                          {locale === "ar"
                            ? "تُدفع الخدمات المختارة كاملة مع العربون، وهي غير قابلة للاسترداد."
                            : "Selected add-ons are paid in full alongside your 20% advance (non-refundable)."}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-soft bg-surface/70 px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{selectedPurpose}</p>
                        <p className="text-xs text-muted-foreground">
                          {selectedAddonList.length > 0
                            ? (locale === "ar"
                                ? `${selectedAddonList.length} خدمات إضافية مختارة (${formatMoney(fareResult.addonsTotal)})`
                                : `${selectedAddonList.length} add-on ${selectedAddonList.length === 1 ? "service" : "services"} selected (${formatMoney(fareResult.addonsTotal)})`)
                            : (locale === "ar" ? "لا توجد خدمات إضافية مدفوعة مختارة" : "No paid add-on services selected")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setServicesEditorOpen(true)}
                        className="min-h-9 px-3 rounded-lg border border-line bg-surface hover:border-gold text-xs font-semibold text-primary transition-colors cursor-pointer"
                      >
                        {locale === "ar" ? "تعديل الخدمات" : "Edit services"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* STEP 2: GUEST DETAILS */}
              <div className={cn(mobileStep === 2 ? "block" : "hidden lg:block", "lg:mt-7 lg:border-t lg:border-line-soft lg:pt-6")}>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line-soft pb-3">
                  <h2 id="guest-heading" className="font-heading text-foreground heading-sub">{dict.checkout.guestDetails}</h2>
                  <p className="text-xs text-muted-foreground">{locale === "ar" ? "الحقول الإلزامية مميزة بـ *" : "Required fields *"}</p>
                </div>

                {!user && (
                  <button type="button" onClick={() => openAuthModal("Sign in to auto-fill your contact details.")} className="mb-4 min-h-10 text-sm font-medium text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
                    {locale === "ar" ? "تسجيل الدخول للملء التلقائي" : "Sign in to auto-fill"}
                  </button>
                )}
                {user && (
                  <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {locale === "ar" ? "يمكنك مراجعة وتعديل بياناتك أدناه." : "Details can be reviewed and edited below."}
                  </p>
                )}

                <div className="space-y-4">
                  <div>
                    <label htmlFor="fullName" className="text-sm font-medium text-foreground">
                      {dict.checkout.fullName} <span className="text-primary">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="name"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(event) => { setFullName(event.target.value); persistDraft({ fullName: event.target.value }); setErrors((current) => ({ ...current, fullName: "" })); }}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? "fullName-error" : undefined}
                      placeholder={locale === "ar" ? "الاسم كما هو مدون في إثبات الهوية أو الجواز" : "Name as shown on your ID"}
                      className={fieldClass("fullName")}
                    />
                    {errors.fullName && <p id="fullName-error" className="mt-1.5 text-sm text-rose-300">{errors.fullName}</p>}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="text-sm font-medium text-foreground">
                        {dict.checkout.phone} <span className="text-primary">*</span>
                      </label>
                      <input
                        id="phone"
                        name="tel"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(event) => { setPhone(event.target.value); persistDraft({ phone: event.target.value }); setErrors((current) => ({ ...current, phone: "" })); }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "phone-error" : "phone-help"}
                        placeholder="+91 / +966 / +971 ..."
                        className={fieldClass("phone")}
                      />
                      {errors.phone ? <p id="phone-error" className="mt-1.5 text-sm text-rose-300">{errors.phone}</p> : <p id="phone-help" className="mt-1.5 text-xs text-muted-foreground">{locale === "ar" ? "سنستخدم هذا الرقم لتأكيد الحجز عبر واتساب." : "Used for reservation & WhatsApp check-in."}</p>}
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium text-foreground">
                        {dict.checkout.email} <span className="text-primary">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => { setEmail(event.target.value); persistDraft({ email: event.target.value }); setErrors((current) => ({ ...current, email: "" })); }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        placeholder="you@example.com"
                        className={fieldClass("email")}
                      />
                      {errors.email && <p id="email-error" className="mt-1.5 text-sm text-rose-300">{errors.email}</p>}
                    </div>
                  </div>

                  <label className="flex min-h-12 items-start gap-3 rounded-lg border border-line-soft p-3 text-sm text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternational}
                      onChange={(event) => { setIsInternational(event.target.checked); persistDraft({ isInternational: event.target.checked }); }}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                    <span>
                      <span className="font-medium">{dict.checkout.internationalGuest}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                        {locale === "ar" ? "جواز سفر ساري مطلوب عند تسجيل الوصول." : "Physical passport required at check-in."}
                      </span>
                    </span>
                  </label>

                  {!specialRequestsOpen ? (
                    <button
                      type="button"
                      onClick={() => setSpecialRequestsOpen(true)}
                      className="flex min-h-11 w-full items-center justify-between rounded-lg border border-dashed border-line px-3.5 text-xs font-medium text-primary hover:border-gold cursor-pointer"
                    >
                      <span>{locale === "ar" ? "+ إضافة وقت الوصول أو طلب خاص (اختياري)" : "+ Add arrival time or special request (optional)"}</span>
                      <Plus className="h-4 w-4 shrink-0" />
                    </button>
                  ) : (
                    <div>
                      <label htmlFor="specialRequests" className="text-sm font-medium text-foreground">
                        {dict.checkout.specialRequests}
                      </label>
                      <textarea
                        id="specialRequests"
                        name="specialRequests"
                        rows={2}
                        maxLength={300}
                        value={specialRequests}
                        onChange={(event) => { setSpecialRequests(event.target.value); persistDraft({ specialRequests: event.target.value }); }}
                        placeholder={locale === "ar" ? "وقت الوصول المتوقع أو أي طلب خاص" : "Expected arrival time or special request"}
                        className={cn(fieldClass("specialRequests"), "resize-y py-2.5 leading-6")}
                      />
                      <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">{specialRequests.length}/300</p>
                    </div>
                  )}
                </div>
              </div>

              {/* STEP 3: OFFERS, REVIEW & CONFIRM */}
              <div className={cn(mobileStep === 3 ? "block" : "hidden lg:block", "space-y-4 lg:mt-5")}>
                {/* Mobile Trip & Guest Recap */}
                <div className="lg:hidden rounded-xl border border-line-soft bg-surface/80 divide-y divide-line-soft">
                  <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{localizedRoom.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {formatStayDate(checkInDate, locale)} – {formatStayDate(checkOutDate, locale)} ·{" "}
                        {areDatesValid
                          ? (locale === "ar" ? `${nights} ${nights === 1 ? "ليلة" : "ليال"}` : `${nights} ${nights === 1 ? "night" : "nights"}`)
                          : (locale === "ar" ? "تواريخ غير صالحة" : "Dates needed")}{" "}
                        · {adultsCount}{kidsCount > 0 ? `+${kidsCount}` : ""} {locale === "ar" ? "ضيوف" : "guests"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToMobileStep(1)}
                      className="shrink-0 text-xs font-semibold text-primary underline underline-offset-4 cursor-pointer"
                    >
                      {locale === "ar" ? "تعديل" : "Edit"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{fullName || (locale === "ar" ? "النزيل" : "Guest")}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground" dir="ltr">
                        {phone} · {email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToMobileStep(2)}
                      className="shrink-0 text-xs font-semibold text-primary underline underline-offset-4 cursor-pointer"
                    >
                      {locale === "ar" ? "تعديل" : "Edit"}
                    </button>
                  </div>
                </div>

                {/* Mobile Promo Code (desktop shows it inside sticky aside) */}
                <div className="lg:hidden">
                  <PromoCodeBox
                    appliedPromoCode={appliedPromoCode}
                    onPromoChange={setAppliedPromoCode}
                    discountAmount={fareResult.baseRentDiscount}
                    discountSource={fareResult.discountSource}
                    activeDiscountPercent={Math.round(fareResult.discountRate * 100)}
                    locale={locale}
                    compact
                  />
                </div>

                {/* Flatel Member ID */}
                {!memberIdOpen && !activeMember ? (
                  <button
                    type="button"
                    onClick={() => setMemberIdOpen(true)}
                    className="flex min-h-11 w-full items-center justify-between rounded-lg border border-dashed border-line px-3.5 text-xs font-medium text-primary hover:border-gold cursor-pointer"
                  >
                    <span>
                      {memberCode.trim()
                        ? (locale === "ar" ? `تطبيق رقم العضوية (${memberCode.trim()})` : `Apply saved Member ID (${memberCode.trim()})`)
                        : (locale === "ar" ? "+ هل لديك رقم عضوية فلاتيل؟" : "+ Have a Flatel Member ID?")}
                    </span>
                    <Plus className="h-4 w-4 shrink-0" />
                  </button>
                ) : (
                  <div className="rounded-lg border border-line-soft p-3">
                    <label htmlFor="memberCode" className="text-sm font-medium text-foreground">
                      {locale === "ar" ? "رقم عضوية فلاتيل (اختياري)" : "Flatel Member ID (optional)"}
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="memberCode"
                        name="memberCode"
                        dir="ltr"
                        autoComplete="off"
                        value={memberCode}
                        onChange={(event) => { setMemberCode(event.target.value.toUpperCase()); setMemberCheck({ status: "idle" }); }}
                        placeholder="FL-AB12CD"
                        className={cn(fieldClass("memberCode"), "mt-0 font-mono uppercase tracking-wider")}
                      />
                      <button
                        type="button"
                        onClick={handleApplyMember}
                        disabled={!memberCode.trim() || memberCheck.status === "checking" || isBusy}
                        className="min-h-12 shrink-0 rounded-lg border border-line-strong px-4 text-sm font-semibold text-primary hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
                      >
                        {memberCheck.status === "checking" ? (locale === "ar" ? "جارٍ التحقق…" : "Checking…") : (locale === "ar" ? "تطبيق" : "Apply")}
                      </button>
                    </div>
                    {activeMember && (
                      <p role="status" className="mt-2 text-sm text-primary">
                        {locale === "ar"
                          ? `مرحباً ${activeMember.name} — تم تطبيق سعر العضو (${activeMember.percent}%).`
                          : `Welcome back, ${activeMember.name} — member rate (${activeMember.percent}%) applied.`}
                      </p>
                    )}
                    {memberCheck.status === "error" && <p role="alert" className="mt-2 text-sm text-rose-300">{memberCheck.message}</p>}
                  </div>
                )}

                {/* Mobile Itemized Price Breakdown & Cancellation Notice */}
                <div className="lg:hidden rounded-xl border border-line-soft bg-surface/70 p-4 space-y-3">
                  {priceBreakdownContent}
                  <p className="border-t border-line-soft pt-3 text-xs leading-5 text-muted-foreground">
                    <strong className="text-foreground">{dict.checkout.cancellationPolicy}:</strong>{" "}
                    {dict.checkout.cancellationNotice}
                  </p>
                </div>

                <p className="flex items-center gap-2.5 border-t border-line-soft pt-4 text-xs sm:text-sm text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                  <span>{dict.checkout.photoIdNotice}</span>
                </p>

                <div className="border-t border-line-soft pt-4">
                  <label className="flex items-start gap-3 text-xs sm:text-sm leading-5 sm:leading-6 text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(event) => { setAgreeTerms(event.target.checked); persistDraft({ agreeTerms: event.target.checked }); setErrors((current) => ({ ...current, terms: "" })); }}
                      aria-invalid={Boolean(errors.terms)}
                      aria-describedby={errors.terms ? "terms-error" : undefined}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                    <span>
                      {dict.checkout.termsAgreement}{" "}
                      <Link
                        href={`${basePath}/policies`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline underline-offset-4 hover:text-foreground"
                      >
                        {locale === "ar" ? "عرض الشروط" : "Full policy"}
                      </Link>
                    </span>
                  </label>
                  {errors.terms && <p id="terms-error" className="mt-2 text-sm text-rose-300">{errors.terms}</p>}
                </div>

                {(errors.dates || errors.booking) && <p role="alert" className="text-sm text-rose-300">{errors.dates || errors.booking}</p>}

                {/* Desktop Submit CTA (Mobile uses sticky bottom bar) */}
                <div className="hidden lg:block border-t border-line-soft pt-5">
                  <button
                    type="submit"
                    disabled={!canSubmitFinal}
                    className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-fg-faint disabled:text-fg cursor-pointer"
                  >
                    {paymentGatewayConfigured ? <CreditCard className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
                    {isSubmitting
                      ? paymentGatewayConfigured
                        ? (locale === "ar" ? "جاري فتح بوابة الدفع الآمنة..." : "Opening secure payment…")
                        : (locale === "ar" ? "جاري إرسال طلب الحجز..." : "Sending booking request…")
                      : paymentOpen
                      ? (locale === "ar" ? "الدفع قيد المعالجة..." : "Payment in progress…")
                      : !areDatesValid
                      ? (locale === "ar" ? "حدد التواريخ للمتابعة" : "Select dates to continue")
                      : !paymentGatewayConfigured
                      ? (locale === "ar"
                          ? `إرسال طلب الحجز (${formatMoney(fareResult.advancePayable)} عند التأكيد)`
                          : `Request booking (${formatMoney(fareResult.advancePayable)} advance)`)
                      : fareResult.servicesPrepaid > 0
                      ? (locale === "ar" ? `سداد ${formatMoney(fareResult.advancePayable)} وتأكيد الحجز` : `Pay ${formatMoney(fareResult.advancePayable)} & confirm booking`)
                      : (locale === "ar" ? `سداد عربون ${formatMoney(fareResult.advancePayable)} وتأكيد الحجز` : `Pay ${formatMoney(fareResult.advancePayable)} advance & confirm booking`)}
                  </button>
                  <p className="mt-2.5 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                    {paymentGatewayConfigured
                      ? (locale === "ar"
                          ? `دفع آمن عبر Razorpay · تأكيد فوري بعد التحقق من ${areDatesValid ? formatMoney(fareResult.advancePayable) : "العربون"}`
                          : `Secure Razorpay checkout · Instant confirmation after ${areDatesValid ? formatMoney(fareResult.advancePayable) : "advance"} payment`)
                      : (locale === "ar"
                          ? "يُحفظ الطلب فوراً مع خيار الإرسال عبر واتساب لتأكيد التوفر والدفع."
                          : "Booking request saved · Confirm & pay 20% advance via WhatsApp")}
                  </p>
                </div>

                {!paymentGatewayConfigured && (
                  <p className="lg:hidden text-center text-xs text-muted-foreground">
                    {locale === "ar"
                      ? "يُحفظ الطلب أولاً مع زر الإرسال عبر واتساب."
                      : "Request saved first · Share via WhatsApp on the next screen."}
                  </p>
                )}
              </div>
            </form>
          </section>

          <aside aria-label="Booking summary" className="hidden lg:block lg:sticky lg:top-6">
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <h2 className="mb-4 font-heading text-foreground heading-sub">{dict.checkout.bookingSummary}</h2>
              {summaryContent}
            </div>
          </aside>
        </div>
      </div>

      <MobileStickyPayBar
        step={mobileStep}
        areDatesValid={areDatesValid}
        formattedAdvance={formatMoney(fareResult.advancePayable)}
        isBusy={isBusy}
        isSubmitting={isSubmitting}
        paymentOpen={paymentOpen}
        canSubmitStep3={canSubmitFinal}
        hasServicesPrepaid={fareResult.servicesPrepaid > 0}
        paymentGatewayConfigured={paymentGatewayConfigured}
        onNext={handleMobileNext}
        formId="checkout-main-form"
        locale={locale}
      />
    </div>
  );
}

/** Several flats in the cart go to the combined checkout; everything else is the single-flat checkout. */
export function CheckoutView({ locale = "en", paymentGatewayConfigured = true }: CheckoutViewProps) {
  const searchParams = useSearchParams();
  if (isGroupCart(parseCart(searchParams.get("cart")))) {
    return <GroupCheckoutView locale={locale} paymentGatewayConfigured={paymentGatewayConfigured} />;
  }
  return <SingleCheckoutView locale={locale} paymentGatewayConfigured={paymentGatewayConfigured} />;
}
