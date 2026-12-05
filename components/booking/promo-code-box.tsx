"use client";

import * as React from "react";
import { Check, Percent, Tag } from "lucide-react";
import { WELCOME_PROMO, resolvePromoCode } from "@/lib/promo-codes";
import { cn } from "@/lib/utils";

interface PromoCodeBoxProps {
  appliedPromoCode: string | null;
  onPromoChange: (code: string | null) => void;
  /** Current discount amount in INR when promo is the winning discount source. */
  discountAmount: number;
  /** Active discount source from calculateFlatelPrice. */
  discountSource: "duration" | "member" | "promo" | null;
  /** Active discount percentage (e.g. 10, 15, 25). */
  activeDiscountPercent: number;
  locale: "en" | "ar";
  compact?: boolean;
  className?: string;
}

/**
 * OYO-inspired interactive coupon & "More Offers" panel styled in Flatel's obsidian-and-gold palette.
 * Allows 1-click toggle of WELCOME DEAR (10% off) or manual promo entry, with clear transparency
 * when a higher automatic long-stay or membership discount supersedes the promo code.
 */
export function PromoCodeBox({
  appliedPromoCode,
  onPromoChange,
  discountAmount,
  discountSource,
  activeDiscountPercent,
  locale,
  compact = false,
  className,
}: PromoCodeBoxProps) {
  const isAr = locale === "ar";
  const [showMoreOffers, setShowMoreOffers] = React.useState(false);
  const [inputCode, setInputCode] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const isPromoChecked = Boolean(appliedPromoCode);
  const isSuperseded = isPromoChecked && discountSource !== "promo" && activeDiscountPercent > WELCOME_PROMO.discountPercent;

  const handleToggleWelcome = () => {
    setErrorMsg(null);
    if (isPromoChecked) {
      onPromoChange(null);
    } else {
      onPromoChange(WELCOME_PROMO.code);
    }
  };

  const handleApplyManual = () => {
    const resolved = resolvePromoCode(inputCode);
    if (!resolved) {
      setErrorMsg(
        isAr
          ? `الرمز غير صالح. جرّب ${WELCOME_PROMO.code} للحصول على خصم ${WELCOME_PROMO.discountPercent}٪.`
          : `Invalid promo code. Try ${WELCOME_PROMO.code} for ${WELCOME_PROMO.discountPercent}% off.`
      );
      return;
    }
    setErrorMsg(null);
    onPromoChange(resolved.code);
    setInputCode("");
    setShowMoreOffers(false);
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-surface/85",
        compact ? "px-3 py-2 space-y-2" : "p-3 space-y-2.5",
        className
      )}
    >
      {/* Primary Coupon Toggle Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/18 border border-gold/45 text-gold"
          >
            <Percent className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-fg leading-snug truncate">
              {isPromoChecked ? (
                <>
                  <span dir="ltr" className="font-mono text-gold">
                    {appliedPromoCode}
                  </span>{" "}
                  <span className="text-fg-soft font-normal">
                    {isAr ? "مُطبّق" : "applied"}
                  </span>
                </>
              ) : (
                <>
                  {isAr ? "طبّق" : "Apply"}{" "}
                  <span dir="ltr" className="font-mono text-gold">
                    {WELCOME_PROMO.code}
                  </span>{" "}
                  <span className="text-fg-muted font-normal">
                    ({WELCOME_PROMO.discountPercent}%)
                  </span>
                </>
              )}
            </p>
            {isSuperseded ? (
              <p className="text-[11px] text-success leading-tight">
                {isAr
                  ? `تم تطبيق خصم أعلى (${activeDiscountPercent}٪)`
                  : `${activeDiscountPercent}% offer applied automatically`}
              </p>
            ) : !compact && isPromoChecked && discountAmount > 0 ? (
              <p className="mt-0.5 text-[11px] text-fg-muted">
                {isAr ? WELCOME_PROMO.descriptionAr : WELCOME_PROMO.descriptionEn}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPromoChecked && discountSource === "promo" && discountAmount > 0 && (
            <span className="font-mono text-xs font-bold text-success tabular-nums">
              -₹{discountAmount.toLocaleString("en-IN")}
            </span>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => {
                setShowMoreOffers((prev) => !prev);
                setErrorMsg(null);
              }}
              className="text-[11px] font-semibold text-gold hover:text-gold-bright hover:underline cursor-pointer"
            >
              {showMoreOffers ? (isAr ? "إخفاء" : "Hide") : (isAr ? "العروض" : "Offers")}
            </button>
          )}
          <button
            type="button"
            role="checkbox"
            aria-checked={isPromoChecked}
            onClick={handleToggleWelcome}
            aria-label={
              isPromoChecked
                ? isAr
                  ? "إزالة الرمز الترويجي"
                  : "Remove promo code"
                : isAr
                  ? "تطبيق الرمز الترويجي"
                  : "Apply promo code"
            }
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-md border transition-colors cursor-pointer",
              isPromoChecked
                ? "border-success bg-success text-ink"
                : "border-line-strong bg-raised hover:border-gold"
            )}
          >
            {isPromoChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>
        </div>
      </div>

      {/* MORE OFFERS Toggle Button (full mode only) */}
      {!compact && (
        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => {
              setShowMoreOffers((prev) => !prev);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-raised/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold hover:border-gold hover:bg-gold/10 transition-colors cursor-pointer"
          >
            <Tag className="h-3 w-3" />
            <span>{showMoreOffers ? (isAr ? "إخفاء العروض" : "HIDE OFFERS") : (isAr ? "عروض أخرى" : "MORE OFFERS")}</span>
          </button>
        </div>
      )}

      {/* Expandable Promo Input + Available Offers List */}
      {showMoreOffers && (
        <div className="space-y-2.5 border-t border-line-soft pt-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              dir="ltr"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value.toUpperCase());
                setErrorMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleApplyManual();
                }
              }}
              placeholder={WELCOME_PROMO.code}
              aria-label={isAr ? "أدخل الرمز الترويجي" : "Enter promo code"}
              className="min-h-9 flex-1 rounded-lg border border-control bg-canvas px-3 font-mono text-xs uppercase tracking-wider text-fg placeholder:text-fg-faint focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              onClick={handleApplyManual}
              disabled={!inputCode.trim()}
              className="min-h-9 shrink-0 rounded-lg border border-gold/60 bg-gold/15 px-3 text-xs font-semibold text-gold hover:bg-gold hover:text-ink disabled:opacity-40 transition-colors cursor-pointer"
            >
              {isAr ? "تطبيق" : "Apply"}
            </button>
          </div>

          {errorMsg && (
            <p role="alert" className="text-[11px] text-rose-300">
              {errorMsg}
            </p>
          )}

          <div className="space-y-1.5 text-[11px] text-fg-soft">
            <p className="font-semibold text-fg uppercase tracking-[0.1em] text-[10px]">
              {isAr ? "العروض المتاحة (يُطبق أعلى خصم تلقائياً)" : "Available offers (highest discount applies)"}
            </p>
            <ul className="space-y-1 text-fg-muted">
              <li>• <span dir="ltr" className="font-mono text-gold">{WELCOME_PROMO.code}</span> — {isAr ? "خصم ١٠٪ على أي إقامة" : "10% off any direct stay"}</li>
              <li>• {isAr ? "إقامة ٧–١٤ ليلة — خصم ١٠٪ تلقائي" : "Weekly Stay (7–14 nights) — 10% off"}</li>
              <li>• {isAr ? "إقامة ١٥–٢٧ ليلة — خصم ١٥٪ تلقائي" : "Bi-Weekly Stay (15–27 nights) — 15% off"}</li>
              <li>• {isAr ? "إقامة ٢٨+ ليلة — خصم ٢٥٪ تلقائي" : "Monthly Stay (28+ nights) — 25% off"}</li>
              <li>• {isAr ? "عضوية فلاتيل — خصم ١٠٪ ذهبية / ١٥٪ بلاتينية" : "Flatel Membership — 10% Golden / 15% Platinum"}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
