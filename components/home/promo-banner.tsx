import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { PROMO_BANNER_CONFIG, getPromoBannerContent } from "@/lib/promo-banner";

interface PromoBannerProps {
  locale: "en" | "ar";
}

/**
 * Full-width editorial promotion banner on the homepage.
 * Inspired by luxury property offer banners, adapted to Flatel's obsidian-and-gold palette.
 */
export function PromoBanner({ locale }: PromoBannerProps) {
  if (!PROMO_BANNER_CONFIG.enabled) return null;

  const content = getPromoBannerContent(locale);
  const isRtl = locale === "ar";

  return (
    <section
      aria-label={content.eyebrow}
      className="relative w-full overflow-hidden border-y border-line bg-canvas"
    >
      {/* Full-bleed luxury residence photograph positioned on the trailing edge */}
      <div className="absolute inset-0">
        <Image
          src={content.imageSrc}
          alt={content.imageAlt}
          fill
          sizes="100vw"
          className={
            isRtl
              ? "object-cover object-left scale-x-[-1]"
              : "object-cover object-right"
          }
          priority={false}
        />
        {/* Subtle directional blend: preserves dark left wall for crisp text while keeping right suite 100% vibrant */}
        <div
          aria-hidden="true"
          className={
            isRtl
              ? "absolute inset-0 bg-gradient-to-l from-canvas/92 from-18% via-canvas/70 via-44% to-transparent to-68%"
              : "absolute inset-0 bg-gradient-to-r from-canvas/92 from-18% via-canvas/70 via-44% to-transparent to-68%"
          }
        />
        {/* Extra vertical scrim on small mobile viewports for effortless legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/45 to-canvas/35 sm:hidden"
        />
      </div>

      {/* Subtle top champagne hairline glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent"
      />

      <div className="relative z-10 container-page py-12 sm:py-16">
        <div className="max-w-2xl space-y-5">
          {/* Eyebrow */}
          <p className="eyebrow">
            {content.eyebrow}
          </p>

          {/* Bold editorial headline */}
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-fg leading-[1.08] text-balance">
            {content.headlineLead}{" "}
            <span className="text-gold font-semibold">{content.headlineAccent}</span>
          </h2>

          {/* Offer details */}
          <div className="space-y-1.5 pt-1">
            <p className="text-sm sm:text-base font-semibold tracking-wide text-fg">
              {content.sublinePrimary}
            </p>
            <p className="text-xs sm:text-sm tracking-wide text-fg-soft leading-relaxed">
              {content.sublineSecondary}
            </p>
          </div>

          {/* CTA row — pill outline primary CTA + quiet secondary link */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href={content.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-gold/75 bg-canvas/75 px-7 min-h-[48px] text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-fg backdrop-blur-xs transition hover:border-gold hover:bg-gold hover:text-ink"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{content.ctaPrimary}</span>
            </a>

            <Link
              href={content.propertiesHref}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-gold hover:text-gold-bright transition-colors"
            >
              <span>{content.ctaSecondary}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* Footnote */}
          <p className="max-w-lg pt-1 text-xs leading-relaxed text-fg-muted">
            {content.footnote}
          </p>
        </div>
      </div>
    </section>
  );
}
