import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FOUNDER_PHOTO, getAboutContent } from "@/lib/about-content";

/** Editorial Founder Ledger (Variant C1): 128×144 framed studio portrait, role, humanized quote, and story link. */
export function FounderStrip({ locale }: { locale: "en" | "ar" }) {
  const content = getAboutContent(locale);
  const href = locale === "ar" ? "/ar/about" : "/about";
  const brandLabel = locale === "ar" ? "ضيافة فلاتيل" : "Flatel Hospitality";

  return (
    <section className="w-full bg-canvas py-10 sm:py-12" aria-label={content.founder.eyebrow}>
      <div className="container-page">
        <div className="border-y border-line py-8 sm:py-10 flex flex-col md:flex-row items-center gap-6 md:gap-9">
          {/* Left: Framed Studio Portrait + Founder Identity */}
          <div className="flex items-center gap-5 shrink-0 md:pe-9 md:border-e md:border-gold/20">
            <div className="relative w-28 h-32 sm:w-32 sm:h-36 rounded-2xl overflow-hidden border border-gold/40 bg-raised shadow-[0_14px_34px_rgba(0,0,0,0.65)] shrink-0 flex items-center justify-center">
              {FOUNDER_PHOTO ? (
                <>
                  <Image
                    src={FOUNDER_PHOTO}
                    alt={content.founder.name}
                    fill
                    sizes="(max-width: 640px) 112px, 128px"
                    className="object-cover object-top"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-canvas/60 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </>
              ) : (
                <span className="font-heading text-4xl font-semibold text-gold leading-none" aria-hidden="true">
                  F
                </span>
              )}
            </div>

            <div className="text-start">
              <p className="font-heading text-2xl text-fg leading-tight">{content.founder.name}</p>
              <p className="text-xs text-gold mt-1">{content.founder.role}</p>
              <p className="text-xs text-fg-muted mt-0.5">{brandLabel}</p>
            </div>
          </div>

          {/* Right: Humanized Quote + Story CTA */}
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-between gap-5 text-center md:text-start">
            <p className="font-heading text-lg sm:text-xl text-fg-soft leading-relaxed max-w-2xl">
              &ldquo;{content.strip.mission}&rdquo;
            </p>
            <Link
              href={href}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl border border-gold/40 hover:border-gold hover:bg-gold hover:text-ink text-xs sm:text-sm font-semibold text-gold whitespace-nowrap transition-colors"
            >
              <span>{content.strip.cta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
