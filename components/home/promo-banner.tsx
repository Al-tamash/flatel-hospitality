import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { PROMO_BANNER_CONFIG, getPromoBannerContent } from "@/lib/promo-banner";

interface PromoBannerProps {
  locale: "en" | "ar";
}

/**
 * Full-width editorial promotion banner on the homepage.
 * Keeps copy crisp and anchored at the CTA row with zero clutter below the buttons.
 */
export function PromoBanner({ locale }: PromoBannerProps) {
  if (!PROMO_BANNER_CONFIG.enabled) return null;

  const content = getPromoBannerContent(locale);
  const isRtl = locale === "ar";

  return (
    <section
      aria-label={content.sectionLabel}
      className="relative w-full overflow-hidden border-y border-line bg-canvas"
    >
      {/* Mobile-only framed photo focused on the sunset living room & skyline */}
      <div className="relative h-52 w-full sm:hidden overflow-hidden bg-surface">
        <Image
          src={content.imageSrc}
          alt={content.imageAlt}
          fill
          sizes="100vw"
          className={
            isRtl
              ? "object-cover object-[18%_center] scale-115 origin-left scale-x-[-1]"
              : "object-cover object-[82%_center] scale-115 origin-right"
          }
          priority={false}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-canvas via-canvas/60 to-transparent"
        />
      </div>

      {/* Tablet & Desktop full-bleed background with directional dark scrim for readable contrast */}
      <div className="hidden sm:block absolute inset-0">
        <Image
          src={content.imageSrc}
          alt={content.imageAlt}
          fill
          sizes="100vw"
          className={isRtl ? "object-cover object-left scale-x-[-1]" : "object-cover object-right"}
          priority={false}
        />
        <div
          aria-hidden="true"
          className={
            isRtl
              ? "absolute inset-0 bg-gradient-to-l from-canvas from-25% via-canvas/90 via-58% to-transparent to-85% lg:from-22% lg:via-canvas/82 lg:via-46% lg:to-72%"
              : "absolute inset-0 bg-gradient-to-r from-canvas from-25% via-canvas/90 via-58% to-transparent to-85% lg:from-22% lg:via-canvas/82 lg:via-46% lg:to-72%"
          }
        />
      </div>

      {/* Subtle top champagne hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />

      <div className="relative z-10 container-page pt-5 pb-9 sm:py-16 lg:py-20">
        <div className="max-w-md lg:max-w-lg space-y-4 sm:space-y-5">
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[3.1rem] font-medium tracking-tight text-fg leading-[1.08] text-balance">
            {content.headlineLead}{" "}
            <span className="text-gold font-semibold">{content.headlineAccent}</span>
          </h2>

          <p className="text-sm sm:text-base text-fg-soft leading-relaxed">
            {content.summary}
          </p>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 pt-1">
            <Link
              href={content.propertiesHref}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-deep px-3 sm:px-6 min-h-[46px] text-xs sm:text-sm font-bold text-ink shadow-md shadow-gold/15 hover:brightness-105 whitespace-nowrap transition-all"
            >
              <span>{content.ctaPrimary}</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180" />
            </Link>

            <a
              href={content.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-line-strong bg-surface/85 px-3 sm:px-5 min-h-[46px] text-xs sm:text-sm font-semibold text-fg hover:border-gold hover:bg-raised whitespace-nowrap transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gold shrink-0" aria-hidden="true" />
              <span>{content.ctaSecondary}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
