"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  ShieldCheck,
  Smartphone,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Compact 4-item booking reassurance strip placed directly below FeaturedFlats,
 * where guests decide whether to book.
 */
const BOOKING_GUARANTEES = [
  {
    label: "20% to reserve",
    labelAr: "٢٠٪ لتأكيد الحجز",
    sub: "Pay 80% balance at check-in",
    subAr: "ادفع ٨٠٪ عند تسجيل الوصول",
    icon: CreditCard,
  },
  {
    label: "Free 48h cancellation",
    labelAr: "إلغاء مجاني حتى ٤٨ ساعة",
    sub: "100% refund of advance deposit",
    subAr: "استرداد ١٠٠٪ للعربون المدفوع",
    icon: ShieldCheck,
  },
  {
    label: "WhatsApp check-in",
    labelAr: "تسجيل وصول عبر واتساب",
    sub: "Arrival details sent to your phone",
    subAr: "تفاصيل الوصول مباشرة على جوالك",
    icon: Smartphone,
  },
  {
    label: "24×7 on-site desk",
    labelAr: "استقبال ٢٤×٧ في الفروع",
    sub: "Dedicated team at both branches",
    subAr: "فريق خدمة متواجد في كلا الفرعين",
    icon: Clock,
  },
];

export function BookingSteps({ className }: { className?: string }) {
  const pathname = usePathname();
  const isAr = pathname?.startsWith("/ar");
  const localePrefix = isAr ? "/ar" : "";

  return (
    <section
      id="how-it-works"
      className={cn("w-full bg-canvas text-fg pt-2 pb-10 sm:pb-12", className)}
      aria-labelledby="how-it-works-heading"
    >
      <div className="container-page">
        <h2 id="how-it-works-heading" className="sr-only">
          {isAr ? "ضمانات الحجز والإقامة في فلاتيل" : "Flatel booking guarantees"}
        </h2>

        <div className="border-y border-line py-6 sm:py-7">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 flex-1">
              {BOOKING_GUARANTEES.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.label}
                    className="flex items-start gap-3.5 text-start"
                  >
                    <div
                      className="w-10 h-10 rounded-full border border-line bg-raised/65 flex items-center justify-center text-gold shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-sans font-semibold text-fg leading-snug">
                        {isAr ? item.labelAr : item.label}
                      </p>
                      <p className="text-xs text-fg-soft mt-0.5 leading-relaxed">
                        {isAr ? item.subAr : item.sub}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-4 xl:pt-0 border-t xl:border-t-0 xl:border-s border-line-soft xl:ps-6 shrink-0 flex items-center">
              <Link
                href={`${localePrefix}/policies`}
                className="text-xs sm:text-sm font-semibold text-gold hover:text-gold-bright hover:underline inline-flex items-center gap-1.5 min-h-[40px] transition-colors"
              >
                <span>{isAr ? "شروط الإلغاء والحجز" : "Cancellation terms"}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
