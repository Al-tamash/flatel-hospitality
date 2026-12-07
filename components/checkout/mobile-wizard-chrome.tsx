"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, CreditCard, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";
import type { CheckoutStep } from "@/lib/checkout/steps";

interface MobileWizardHeaderProps {
  step: CheckoutStep;
  maxReachedStep: CheckoutStep;
  onSelectStep: (step: CheckoutStep) => void;
  backHref: string;
  locale: Locale;
}

export function MobileWizardHeader({
  step,
  maxReachedStep,
  onSelectStep,
  backHref,
  locale,
}: MobileWizardHeaderProps) {
  const isAr = locale === "ar";
  const steps: Array<{ id: CheckoutStep; label: string }> = [
    { id: 1, label: isAr ? "الإقامة" : "Stay" },
    { id: 2, label: isAr ? "البيانات" : "Guest" },
    { id: 3, label: isAr ? "المراجعة" : "Review" },
  ];

  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {step === 1 ? (
            <Link
              href={backHref}
              aria-label={isAr ? "العودة إلى الشقة" : "Back to residence"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-soft bg-surface text-foreground hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft className={cn("h-4 w-4", isAr && "rotate-180")} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStep((step - 1) as CheckoutStep)}
              aria-label={isAr ? "الخطوة السابقة" : "Previous step"}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-soft bg-surface text-foreground hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
            >
              <ArrowLeft className={cn("h-4 w-4", isAr && "rotate-180")} />
            </button>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <Image
              src="/images/flatel-monogram-clean.png"
              alt=""
              width={26}
              height={26}
              className="h-6 w-6 shrink-0 object-contain"
            />
            <span className="truncate font-heading text-lg font-medium text-foreground">
              {isAr ? "تأكيد الحجز" : "Confirm reservation"}
            </span>
          </div>
        </div>

        <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
          {isAr ? `الخطوة ${step} من ٣` : `Step ${step} of 3`}
        </span>
      </div>

      <nav aria-label={isAr ? "مراحل الحجز" : "Checkout steps"} className="grid grid-cols-3 border-t border-border/50">
        {steps.map((item) => {
          const isCurrent = item.id === step;
          const isDone = item.id < step;
          const canJump = item.id <= maxReachedStep && item.id !== step;
          return (
            <button
              key={item.id}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onSelectStep(item.id)}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "relative flex min-h-10 items-center justify-center gap-1.5 px-2 text-xs transition-colors",
                canJump ? "cursor-pointer hover:text-foreground" : "cursor-default",
                isCurrent
                  ? "font-semibold text-primary"
                  : isDone
                  ? "font-medium text-foreground"
                  : "text-fg-faint"
              )}
            >
              <span
                className={cn(
                  "grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] tabular-nums",
                  isDone || isCurrent
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "border border-line-strong text-fg-faint"
                )}
              >
                {isDone ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : item.id}
              </span>
              <span className="truncate">{item.label}</span>
              {isCurrent && (
                <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

interface MobileStickyPayBarProps {
  step: CheckoutStep;
  areDatesValid: boolean;
  formattedAdvance: string;
  isBusy: boolean;
  isSubmitting: boolean;
  paymentOpen: boolean;
  canSubmitStep3: boolean;
  hasServicesPrepaid: boolean;
  paymentGatewayConfigured: boolean;
  onNext: () => void;
  formId: string;
  locale: Locale;
}

export function MobileStickyPayBar({
  step,
  areDatesValid,
  formattedAdvance,
  isBusy,
  isSubmitting,
  paymentOpen,
  canSubmitStep3,
  hasServicesPrepaid,
  paymentGatewayConfigured,
  onNext,
  formId,
  locale,
}: MobileStickyPayBarProps) {
  const isAr = locale === "ar";

  const step3Label = isSubmitting
    ? paymentGatewayConfigured
      ? isAr ? "جاري فتح الدفع..." : "Opening payment…"
      : isAr ? "جاري إرسال الطلب..." : "Sending request…"
    : paymentOpen
    ? isAr ? "قيد المعالجة..." : "Processing…"
    : !areDatesValid
    ? isAr ? "حدد التواريخ" : "Select dates"
    : !paymentGatewayConfigured
    ? isAr ? "إرسال طلب الحجز" : "Request booking"
    : hasServicesPrepaid
    ? isAr ? `سداد ${formattedAdvance} وتأكيد` : `Pay ${formattedAdvance} & confirm`
    : isAr ? `سداد ${formattedAdvance} وتأكيد` : `Pay ${formattedAdvance} & confirm`;

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium text-muted-foreground">
            {paymentGatewayConfigured
              ? isAr ? "المستحق الآن" : "Due now (20%)"
              : isAr ? "العربون عند التأكيد" : "Advance on confirm"}
          </span>
          <span className="block truncate text-lg font-semibold text-primary tabular-nums">
            {areDatesValid ? formattedAdvance : "—"}
          </span>
        </div>

        {step < 3 ? (
          <button
            key="wizard-next"
            type="button"
            onClick={onNext}
            disabled={isBusy}
            className="inline-flex min-h-12 min-w-[152px] items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {step === 1
              ? isAr ? "متابعة" : "Continue"
              : isAr ? "مراجعة الحجز" : "Review booking"}
          </button>
        ) : (
          <button
            key="wizard-submit"
            type="submit"
            form={formId}
            disabled={!canSubmitStep3}
            className="inline-flex min-h-12 min-w-[172px] items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-fg-faint disabled:text-fg cursor-pointer"
          >
            {paymentGatewayConfigured ? (
              <CreditCard className="h-4 w-4 shrink-0" />
            ) : (
              <MessageSquare className="h-4 w-4 shrink-0" />
            )}
            <span>{step3Label}</span>
          </button>
        )}
      </div>
    </div>
  );
}
