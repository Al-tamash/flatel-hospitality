"use client";

import * as React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { BOOKING_POLICY } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface HotelPoliciesSectionProps {
  isAr?: boolean;
  onOpenFullModal?: () => void;
  className?: string;
}

/**
 * OYO-inspired scannable Hotel Policies block:
 * Check-in / Check-out boxes at top + transparent bulleted house rules below.
 * Strictly sourced from BOOKING_POLICY and /policies.
 */
export function HotelPoliciesSection({
  isAr = false,
  onOpenFullModal,
  className,
}: HotelPoliciesSectionProps) {
  const basePath = isAr ? "/ar" : "";

  const rules = isAr
    ? [
        `عربون حجز ${BOOKING_POLICY.ADVANCE_PAYMENT_PERCENTAGE}٪ عبر الإنترنت (UPI أو البطاقات البنكية) لتثبيت الشقة، والرصيد المتبقي ${BOOKING_POLICY.REMAINING_BALANCE_PERCENTAGE}٪ يُسدد عند الوصول نقداً أو عبر UPI.`,
        `إلغاء مجاني مع استرداد ١٠٠٪ من العربون حتى ${BOOKING_POLICY.FREE_CANCELLATION_HOURS} ساعة قبل موعد الوصول (${BOOKING_POLICY.CHECK_IN_START}). الخدمات الإضافية المدفوعة غير قابلة للاسترداد.`,
        "يشترط القانون تقديم إثبات هوية رسمي أصلي ساري المفعول لجميع النزلاء البالغين عند تسجيل الوصول (الهوية الوطنية/رخصة القيادة للنزلاء المحليين، أو جواز السفر والتأشيرة للنزلاء الدوليين). بطاقة PAN غير مقبولة.",
        "جميع الشقق خالية من التدخين بنسبة ١٠٠٪ داخل الغرف (تطبق رسوم تنظيف وتعقيم ٢٬٥٠٠ روبية في حال المخالفة)، ويُسمح بالتدخين في الشرفات الخارجية فقط.",
        "ساعات الهدوء من ١٠:٠٠ مساءً إلى ٧:٠٠ صباحاً، ويُسمح بالزوار غير المسجلين بين ٩:٠٠ صباحاً و٨:٠٠ مساءً فقط.",
        "تسجيل الوصول المبكر أو المغادرة المتأخرة يخضع لتوفر الشقة وبالتنسيق المسبق مع مكتب الاستقبال.",
        `الأطفال مشمولون حسب سعة الشقة الأساسية، وكل طفل إضافي ٣٠٠ روبية/ليلة. النزلاء البالغون الإضافيون ${BOOKING_POLICY.EXTRA_PERSON_FEE_PER_NIGHT} روبية/ليلة (يشمل مرتبة إضافية ووسادة وبطانية). يتوفر سرير أطفال رضع مجاناً عند الطلب المسبق.`,
        "تنظيف فندقي احترافي مجاني يوماً بعد يوم مع تبديل البياضات والمناشف.",
      ]
    : [
        `Pay ${BOOKING_POLICY.ADVANCE_PAYMENT_PERCENTAGE}% advance online (UPI, Credit/Debit Cards, or Net Banking) to confirm; remaining ${BOOKING_POLICY.REMAINING_BALANCE_PERCENTAGE}% settled at check-in via Cash or UPI.`,
        `Free cancellation with 100% advance refund up to ${BOOKING_POLICY.FREE_CANCELLATION_HOURS} hours prior to check-in (${BOOKING_POLICY.CHECK_IN_START}). Non-refundable within ${BOOKING_POLICY.FREE_CANCELLATION_HOURS} hours; paid add-on services are non-refundable.`,
        "Original valid Government Photo ID is mandatory for every adult guest at check-in (Aadhaar, Driving License, Voter ID, or Passport for Indian nationals; valid Passport & Indian Visa for international guests). PAN card is not accepted.",
        "100% smoke-free inside apartment interiors (₹2,500 deep-cleaning fee applies for indoor violations); designated outdoor balconies permitted.",
        "Quiet hours are observed from 10:00 PM to 7:00 AM. Non-registered visitors are permitted only between 9:00 AM and 8:00 PM.",
        "Early check-in or late check-out is subject to flat availability upon advance coordination with the desk.",
        `Children up to base flat allowance are included (additional children ₹300/night). Extra adult guests beyond base capacity are ₹${BOOKING_POLICY.EXTRA_PERSON_FEE_PER_NIGHT}/night with extra mattress, pillow, and blanket provided; complimentary baby cot on prior request.`,
        `${BOOKING_POLICY.HOUSEKEEPING_SCHEDULE} with sanitized linens and fresh towels.`,
      ];

  return (
    <section
      data-reveal
      className={cn("space-y-5", className)}
      aria-labelledby="policies-heading"
    >
      <div className="flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <h2 id="policies-heading" className="font-heading text-fg heading-sub">
            {isAr ? "سياسات الفندق وقواعد الإقامة" : "Hotel Policies"}
          </h2>
          <p className="text-xs text-fg-muted mt-0.5">
            {isAr
              ? "مواعيد تسجيل الوصول والمغادرة وشروط الحجز والإقامة."
              : "Check-in timings, payment terms, ID rules, and house guidelines."}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {onOpenFullModal && (
            <button
              type="button"
              onClick={onOpenFullModal}
              className="text-xs font-semibold text-gold hover:text-fg cursor-pointer transition-colors"
            >
              {isAr ? "تفاصيل الإلغاء ←" : "Cancellation summary →"}
            </button>
          )}
          <Link
            href={`${basePath}/policies`}
            className="text-xs font-semibold text-gold hover:text-fg transition-colors"
          >
            {isAr ? "عرض كافة السياسات ←" : "View Guest Policy →"}
          </Link>
        </div>
      </div>

      {/* Top 2 Check-in / Check-out Highlighted Boxes (Matching OYO layout) */}
      <div className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-xl border border-line bg-surface/90 px-4 py-3 space-y-1 min-w-[160px]">
          <div className="flex items-center gap-1.5 text-xs text-fg-muted">
            <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{isAr ? "تسجيل الوصول" : "Check-in"}</span>
          </div>
          <p className="font-heading text-base sm:text-lg font-semibold text-fg tabular-nums">
            {isAr ? "١١:٠٠ ص – ١:٠٠ م" : BOOKING_POLICY.CHECK_IN_WINDOW}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface/90 px-4 py-3 space-y-1 min-w-[160px]">
          <div className="flex items-center gap-1.5 text-xs text-fg-muted">
            <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{isAr ? "تسجيل المغادرة" : "Check-out"}</span>
          </div>
          <p className="font-heading text-base sm:text-lg font-semibold text-fg tabular-nums">
            {isAr ? "١١:٠٠ صباحاً" : BOOKING_POLICY.CHECK_OUT_TIME}
          </p>
        </div>
      </div>

      {/* Clear Bulleted House Rules directly visible on page */}
      <ul className="space-y-2.5 text-xs sm:text-sm text-fg-soft leading-relaxed pt-1">
        {rules.map((rule, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span
              className="mt-2 h-1.5 w-1.5 rounded-full bg-gold shrink-0"
              aria-hidden="true"
            />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
