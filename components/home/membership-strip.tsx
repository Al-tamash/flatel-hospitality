import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MembershipCard } from "@/components/membership/membership-card";
import { MembershipSilkBackdrop } from "@/components/membership/membership-silk-backdrop";
import { getCardContent, getMembershipContent } from "@/lib/membership/membership-content";

/** Homepage teaser for the Flatel O Signature Membership in its signature Royal Maroon & Champagne Gold palette. */
export function MembershipStrip({ locale }: { locale: "en" | "ar" }) {
  const content = getMembershipContent(locale);
  const href = locale === "ar" ? "/ar/membership" : "/membership";
  const isRtl = locale === "ar";

  return (
    <section className="w-full bg-canvas py-10 sm:py-12" aria-label={content.eyebrow}>
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl border border-[#E5C178]/35 bg-[#1B060D] px-6 py-9 sm:px-10 sm:py-11 shadow-[0_24px_60px_rgba(27,6,13,0.55)]">
          <MembershipSilkBackdrop isRtl={isRtl} variant="strip" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_minmax(0,400px)] items-center">
            <div className="space-y-4 text-center lg:text-start">
              <h2 className="font-heading text-[#FAF0E2] heading-section">{content.strip.title}</h2>
              <p className="mx-auto lg:mx-0 max-w-xl text-sm sm:text-base text-[#EBD7C0] leading-relaxed">
                {content.strip.body}
              </p>
              <div className="pt-1">
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-xl bg-gradient-to-r from-[#F5E0C3] via-gold to-gold-deep text-[#1B060D] text-sm font-bold shadow-md shadow-gold/20 hover:brightness-105 transition"
                >
                  <span>{content.strip.cta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            {/* Both Platinum and Golden cards shown together */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 items-center justify-items-center max-w-[400px] mx-auto lg:mx-0 w-full">
              <MembershipCard
                content={getCardContent(content, "platinum")}
                className="max-w-[195px] -rotate-2"
                sheenDelaySeconds={0}
              />
              <MembershipCard
                content={getCardContent(content, "golden")}
                className="max-w-[195px] rotate-2 translate-y-2"
                sheenDelaySeconds={4.5}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
