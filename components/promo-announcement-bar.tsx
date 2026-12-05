"use client";

import * as React from "react";
import { Check, Copy, Tag } from "lucide-react";
import { WELCOME_PROMO } from "@/lib/promo-codes";

interface PromoAnnouncementBarProps {
  isAr: boolean;
}

/**
 * Slim non-sticky announcement bar placed above the sticky SiteHeader.
 * Scrolls away cleanly while keeping the sticky navbar compact on desktop and mobile.
 */
export function PromoAnnouncementBar({ isAr }: PromoAnnouncementBarProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_PROMO.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: ignore if clipboard API is unavailable
    }
  };

  return (
    <div className="w-full border-b border-gold/25 bg-gradient-to-r from-[#140D08] via-[#261A0D] to-[#140D08] px-3 py-2 text-center select-none">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-sans font-medium tracking-[0.1em] text-fg-soft">
        <span className="inline-flex items-center gap-1.5 text-gold font-semibold uppercase">
          <Tag className="h-3 w-3 shrink-0" />
          {isAr
            ? `عرض لفترة محدودة: خصم ${WELCOME_PROMO.discountPercent}٪ — استخدم الرمز:`
            : `LIMITED TIME OFFER: GET ${WELCOME_PROMO.discountPercent}% OFF — USE PROMO CODE:`}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          title={isAr ? "نسخ الرمز الترويجي" : "Click to copy promo code"}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-gold/12 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.14em] text-gold hover:bg-gold hover:text-ink transition-colors cursor-pointer"
        >
          <span dir="ltr">{WELCOME_PROMO.code}</span>
          {copied ? (
            <Check className="h-3 w-3 shrink-0" />
          ) : (
            <Copy className="h-3 w-3 shrink-0 opacity-80" />
          )}
        </button>

        {copied && (
          <span className="text-[11px] font-semibold text-success">
            {isAr ? "تم النسخ" : "Copied"}
          </span>
        )}
      </div>
    </div>
  );
}
