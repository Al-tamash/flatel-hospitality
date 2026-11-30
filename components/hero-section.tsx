"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { BookingSearch } from "@/components/hero/booking-search";
import { HeroFeaturedCards } from "@/components/hero-featured-cards";
import { getLocaleFromPath, getDictionary } from "@/lib/i18n";
import { Starlight } from "@/components/effects/starlight";
import { cn } from "@/lib/utils";

interface HeroSectionProps {
  /** Optional custom hero background image URL (e.g. from Cloudflare R2) */
  customImageUrl?: string;
}

export function HeroSection({ customImageUrl }: HeroSectionProps) {
  const pathname = usePathname();
  const currentLocale = getLocaleFromPath(pathname);
  const dict = getDictionary(currentLocale);
  const isAr = currentLocale === "ar";
  const localePrefix = isAr ? "/ar" : "";
  const heroImageSrc = customImageUrl || "/images/hero-apartment.jpg";

  return (
    <section
      data-motion
      className="relative z-20 w-full bg-canvas overflow-visible select-none"
      aria-label="FLATEL Hospitality — Find Your Place to Stay"
    >
      {/* Slim Top Promo Code Strip (directly below navbar) */}
      <div className="w-full border-b border-gold/25 bg-gradient-to-r from-[#16100A] via-[#261B0E] to-[#16100A] px-4 py-2 text-center">
        <p className="text-[11px] sm:text-xs font-sans font-semibold tracking-[0.14em] uppercase text-gold">
          {isAr
            ? "عرض لفترة محدودة: احصل على خصم خاص — استخدم الرمز الترويجي: WELCOME DEAR"
            : "LIMITED TIME OFFER: GET A SPECIAL DISCOUNT — USE PROMO CODE: WELCOME DEAR"}
        </p>
      </div>

      {/* ======================================================== */}
      {/* 1. CINEMATIC LUXURY APARTMENT BACKGROUND & OVERLAYS      */}
      {/* ======================================================== */}
      <div className="relative w-full min-h-[460px] sm:min-h-[550px] lg:min-h-[600px] flex flex-col justify-between">
        {/* Background Image Container with deliberate mobile crop */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <Image
            src={heroImageSrc}
            alt="FLATEL Hospitality Serviced Apartments in Hyderabad"
            fill
            priority
            data-hero-bg
            className="object-cover object-[center_32%] sm:object-center scale-[1.01] transition-transform duration-1000"
            sizes="100vw"
          />

          {/* Top Vignette: Seamless gradient merge with sticky header */}
          <div
            className="absolute inset-x-0 top-0 h-28 sm:h-40 bg-gradient-to-b from-canvas via-canvas/80 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Contrast Gradient: Guarantees readability for headline */}
          <div
            className={cn(
              "absolute inset-y-0 w-full lg:w-[70%] pointer-events-none",
              isAr
                ? "right-0 bg-gradient-to-l from-canvas/98 via-canvas/88 sm:via-canvas/80 to-canvas/40 sm:to-transparent"
                : "left-0 bg-gradient-to-r from-canvas/98 via-canvas/88 sm:via-canvas/80 to-canvas/40 sm:to-transparent"
            )}
            aria-hidden="true"
          />

          {/* Ambient Golden Radial Light Leak */}
          <div
            className={cn(
              "absolute inset-0 pointer-events-none",
              isAr
                ? "bg-[radial-gradient(circle_at_80%_35%,color-mix(in_srgb,var(--gold)_15%,transparent)_0%,transparent_65%)]"
                : "bg-[radial-gradient(circle_at_20%_35%,color-mix(in_srgb,var(--gold)_15%,transparent)_0%,transparent_65%)]"
            )}
            aria-hidden="true"
          />

          {/* Overall Soft Ambient Overlay */}
          <div
            className="absolute inset-0 bg-canvas/45 pointer-events-none"
            aria-hidden="true"
          />

          {/* Starlight night sky over the dark side of the hero, fading out over the photo */}
          <Starlight
            seed={7}
            className={cn(
              isAr
                ? "[mask-image:linear-gradient(to_left,black_0%,black_35%,transparent_70%)]"
                : "[mask-image:linear-gradient(to_right,black_0%,black_35%,transparent_70%)]"
            )}
          />
        </div>

        {/* ======================================================== */}
        {/* 2. HERO EDITORIAL (Purpose-Built for Mobile & RTL)       */}
        {/* ======================================================== */}
        <div className="relative z-10 w-full container-page pt-8 sm:pt-12 lg:pt-14 pb-3 sm:pb-8">
          <div className={cn("max-w-2xl", isAr ? "text-right" : "text-left")}>
            {/* Luxury Eyebrow Text & Golden Horizontal Accent */}
            <div data-hero-item className={cn("flex items-center gap-3 mb-3 sm:mb-4", isAr && "flex-row-reverse justify-end")}>
              <div
                data-hero-accent
                className="w-8 sm:w-10 h-[2px] bg-gold rounded-full shrink-0"
                aria-hidden="true"
              />
              <span className="text-[11px] sm:text-xs font-sans font-semibold tracking-[0.18em] text-gold uppercase">
                {dict.home.heroBadge}
              </span>
            </div>

            {/* Headline with Luxury Proportions */}
            <h1 data-hero-item className="font-heading text-fg heading-hero">
              {dict.home.heroTitleLine1}{" "}
              <span className="text-gold block sm:inline">{dict.home.heroTitleHighlight}</span>
            </h1>

            {/* Subtitle with Generous Line Height */}
            <p data-hero-item className="mt-3.5 sm:mt-5 text-sm sm:text-base md:text-lg text-fg-soft font-sans font-normal leading-relaxed max-w-xl text-balance">
              {dict.home.heroSubtitle}
            </p>

            {/* Explore Flats CTA Button */}
            <div data-hero-item className="mt-5 sm:mt-7 hidden sm:block">
              <Link
                href={`${localePrefix}/properties`}
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-105 text-ink font-sans font-semibold text-xs sm:text-sm tracking-wide transition-all duration-200 shadow-lg shadow-gold/25 active:scale-[0.98] group"
              >
                <span>{dict.home.exploreResidences}</span>
                {isAr ? (
                  <ArrowLeft className="w-4 h-4 text-ink transition-transform group-hover:-translate-x-1" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-ink transition-transform group-hover:translate-x-1" />
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Integrated Booking Search Bar */}
        <div data-hero-search className="relative z-30 w-full container-page mt-auto pt-2 sm:pt-6">
          <BookingSearch />
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. WHY FLATEL? + 3 STAY PURPOSE CARDS                    */}
      {/* ======================================================== */}
      <div className="relative w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-gold-lattice opacity-[0.15] [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_85%,transparent_100%)]"
          aria-hidden="true"
        />
        <div data-hero-cards className="relative z-20 w-full container-page pt-10 sm:pt-12 pb-8 space-y-7 sm:space-y-8">
          {/* WHY FLATEL? Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px flex-1 max-w-[260px] bg-gradient-to-r from-transparent to-gold/45" aria-hidden="true" />
              <span className="text-xs font-sans font-semibold tracking-[0.2em] uppercase text-fg-soft">
                {isAr ? "لماذا فلاتيل؟" : "WHY FLATEL?"}
              </span>
              <span className="h-px flex-1 max-w-[260px] bg-gradient-to-l from-transparent to-gold/45" aria-hidden="true" />
            </div>
            <h2 className="font-heading heading-section text-gold">
              {isAr ? (
                <>
                  عناوين مختلفة. معيار واحد{" "}
                  <span className="text-fg">لا يقبل المساومة.</span>
                </>
              ) : (
                <>
                  Different Addresses. One{" "}
                  <span className="text-fg">Uncompromised</span> Standard.
                </>
              )}
            </h2>
            <p className="text-sm sm:text-base text-fg-soft font-sans leading-relaxed max-w-2xl mx-auto">
              {isAr
                ? "مصممة لاحتياجاتك الحقيقية ومقدمة بعناية متواصلة — لتشعر في كل إقامة بالهدوء والموثوقية والراحة في جميع فروعنا."
                : "Designed for real needs and delivered with consistent care—so every stay feels calm, reliable, and seamless across every branch."}
            </p>
          </div>

          <HeroFeaturedCards />
        </div>
      </div>
    </section>
  );
}

