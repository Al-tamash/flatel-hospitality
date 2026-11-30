"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Baby,
  BedDouble,
  Car,
  Check,
  ChevronDown,
  Compass,
  HeartPulse,
  Home,
  Landmark,
  Map,
  MapPin,
  PhoneCall,
  Plus,
  Shirt,
  ShoppingBag,
  Stethoscope,
  Ticket,
  Tv,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import {
  getServiceFramework,
  type FrameworkIconKey,
  type ServiceBadge,
} from "@/lib/purpose/service-framework";
import { cn } from "@/lib/utils";
import { WHATSAPP_CONFIG } from "@/lib/constants";
import type { RoomDetail } from "@/lib/mock-rooms";
import { getLocalizedRoom } from "@/lib/i18n/room-localizer";
import { WEDDING_SERVICES } from "@/lib/services-catalog";
import { MAP_PLACES, BRANCH_PINS, type PlaceCategory } from "@/lib/map/places";
import { nearestBranch } from "@/lib/map/geo";
import {
  ARABIC_COMPLIMENTARY_NAMES,
  getServiceDisclaimer,
  getPurposeServices,
  type PurposeId,
} from "@/lib/purpose/purpose-services";
import {
  WEDDING_SERVICE_NAMES_AR,
  getPurposePage,
  recommendFlats,
  weddingServicesExcludingPaid,
} from "@/lib/purpose/purpose-pages";
import { ARABIC_ADDONS_TRANSLATION } from "@/components/rooms/booking-sidebar";
import { WhatsAppIcon } from "@/components/site-footer";

interface PurposePageViewProps {
  purpose: PurposeId;
  locale: "en" | "ar";
  rooms: RoomDetail[];
}

const sectionTitle = "font-heading text-2xl sm:text-3xl text-fg font-normal";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em] text-gold";

function flatImage(room: RoomDetail): string {
  return room.gallery?.find((g) => g.url)?.url || `/images/flats/flat-${room.slug}-luxury.jpg`;
}

const FRAMEWORK_ICONS: Record<FrameworkIconKey, LucideIcon> = {
  home: Home,
  baby: Baby,
  shirt: Shirt,
  utensils: UtensilsCrossed,
  tv: Tv,
  activity: Activity,
  bed: BedDouble,
  phone: PhoneCall,
  heart: HeartPulse,
  car: Car,
  map: Map,
  shopping: ShoppingBag,
  compass: Compass,
  ticket: Ticket,
};

function ServiceBadgePill({ badge }: { badge: ServiceBadge }) {
  if (badge === "FREE") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/35">
        Free
      </span>
    );
  }
  if (badge === "FREE COORDINATION") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-400/30">
        Free Coordination
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-gold/15 text-gold border border-gold/40">
      Paid
    </span>
  );
}

export function PurposePageView({ purpose, locale, rooms }: PurposePageViewProps) {
  const isAr = locale === "ar";
  const prefix = isAr ? "/ar" : "";
  const page = getPurposePage(purpose, locale);
  const framework = getServiceFramework(purpose);
  const { free, paid } = getPurposeServices(purpose);
  const flats = recommendFlats(purpose, rooms).map((room) => getLocalizedRoom(room, locale));
  const firstFlat = flats[0];
  const bookHref = firstFlat ? `${prefix}/properties/${firstFlat.slug}?purpose=${purpose}` : `${prefix}/properties?purpose=${purpose}`;
  const whatsappUrl = WHATSAPP_CONFIG.getUrl(
    isAr ? `مرحباً فلاتيل، أود الاستفسار عن ${page.title}.` : `Hello Flatel, I'd like to ask about a ${page.title} booking.`
  );

  const priceLabel = (price: number | null, perNight: boolean) => {
    if (price === null) return isAr ? "حسب الطلب" : "On quote";
    return `₹${price.toLocaleString("en-IN")}${perNight ? (isAr ? " / ليلة" : " / night") : ""}`;
  };

  const placesBlock = (category: PlaceCategory, title: string, Icon: typeof Landmark) => {
    const places = MAP_PLACES.filter((p) => p.category === category)
      .map((p) => ({ ...p, nearest: nearestBranch(p.coordinates) }))
      .sort((a, b) => a.nearest.km - b.nearest.km);
    return (
      <div className="space-y-5">
        <h2 className={sectionTitle}>{title}</h2>
        <ul data-stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {places.map((place) => {
            const branch = BRANCH_PINS.find((b) => b.slug === place.nearest.slug);
            return (
              <li
                key={place.id}
                className="flex items-start gap-3 py-3 border-t border-line-soft"
              >
                <Icon className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg">{isAr ? place.nameAr : place.name}</p>
                  <p className="text-xs text-fg-muted mt-0.5">
                    {isAr
                      ? `≈${place.nearest.km.toFixed(1)} كم من فرع ${branch?.nameAr ?? ""}`
                      : `≈${place.nearest.km.toFixed(1)} km from our ${branch?.name ?? ""} branch`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const extraBlock = (() => {
    switch (page.extraBlock) {
      case "hospitals":
        return placesBlock("hospital", isAr ? "مستشفيات قريبة" : "Hospitals near our Flatels", Stethoscope);
      case "heritage":
        return placesBlock("heritage", isAr ? "معالم تراثية قريبة" : "Heritage & shopping nearby", Landmark);
      case "wedding": {
        const services = weddingServicesExcludingPaid(WEDDING_SERVICES, paid);
        return (
          <div className="space-y-5">
            <h2 className={sectionTitle}>{isAr ? "خدمات أخرى للزفاف عند الطلب" : "More wedding help on request"}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((service) => (
                <li key={service.id} className="py-4 border-t border-line-soft">
                  <p className="text-sm font-medium text-fg">
                    {(isAr && WEDDING_SERVICE_NAMES_AR[service.id]) || service.title}
                  </p>
                  {!isAr && <p className="text-xs text-fg-muted mt-1 line-clamp-2">{service.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        );
      }
      default:
        return (
          <div className="space-y-5">
            <h2 className={sectionTitle}>
              {page.extraBlock === "family"
                ? isAr
                  ? "مساحة تتسع للعائلة كلها"
                  : "Room for the whole family"
                : isAr
                  ? "مجهزة للعمل"
                  : "Set up for work"}
            </h2>
            <ul data-stagger className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {page.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 py-3 border-t border-line-soft text-sm text-fg"
                >
                  <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        );
    }
  })();

  return (
    <div className="w-full bg-canvas text-fg">
      {/* 1. Hero */}
      <section className="relative w-full min-h-[420px] sm:min-h-[480px] flex items-end overflow-hidden">
        <Image src={page.heroImage} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/70 to-canvas/30" aria-hidden="true" />
        <div className="relative z-10 container-page pb-12 sm:pb-16 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-fg-muted flex items-center gap-2">
            <Link href={prefix || "/"} className="hover:text-fg">
              {isAr ? "الرئيسية" : "Home"}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-fg">{page.title}</span>
          </nav>
          <h1 className="font-heading max-w-3xl heading-hero">{page.title}</h1>
          <p className="text-base sm:text-lg text-gold max-w-2xl">{page.tagline}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={bookHref}
              className="inline-flex items-center gap-2 px-6 min-h-[48px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-105 text-ink text-sm font-bold shadow-lg transition-all"
            >
              <span>{isAr ? "احجز مع هذه الباقة" : `Book with ${page.title.split(" — ")[0]} package`}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 min-h-[48px] rounded-xl border border-line-strong hover:border-gold bg-canvas/70 text-sm font-semibold text-fg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-gold" />
              <span>{isAr ? "تحدث معنا" : "Ask on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </section>

      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-gold-lattice opacity-[0.13] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_95%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 container-page py-14 sm:py-20 space-y-16 sm:space-y-20">
        {/* 2. Who it's for */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="space-y-3">
            <span className={eyebrow}>{isAr ? "لمن هذه الإقامة" : "Who it's for"}</span>
            <p className="font-heading text-2xl sm:text-3xl leading-snug">{page.description}</p>
          </div>
          <ul className="space-y-3">
            {page.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm sm:text-base text-fg-soft">
                <Check className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 3 + 4. Service Framework Blueprint (3-Phase PDF) or Legacy Free/Paid list */}
        {framework ? (
          <section className="space-y-8" aria-labelledby="service-framework-heading">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
              <div className="space-y-1.5">
                <span className={eyebrow}>
                  {isAr ? "إطار خدمات فلاتيل للضيافة" : `Flatel Hospitality Service Framework · Section ${framework.phaseCode}`}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 id="service-framework-heading" className={sectionTitle}>
                    {framework.title}
                  </h2>
                  {framework.overallBadge && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-400/40">
                      {framework.overallBadge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-fg-soft max-w-2xl">{framework.subtitle}</p>
              </div>
            </div>

            {/* 5 Category Quick-Jump Row (matches PDF Blueprint 1–5) */}
            <nav aria-label="Service categories" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {framework.categories.map((cat) => {
                const Icon = FRAMEWORK_ICONS[cat.icon];
                return (
                  <a
                    key={cat.number}
                    href={`#framework-cat-${cat.number}`}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface/85 px-3.5 py-3 hover:border-gold transition-colors"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-gold/10 text-gold">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-mono font-semibold text-gold">0{cat.number}</span>
                      <span className="block text-xs sm:text-sm font-medium text-fg truncate">{cat.shortLabel}</span>
                    </div>
                  </a>
                );
              })}
            </nav>

            {/* Detailed 5-Category Service Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {framework.categories.map((cat) => {
                const Icon = FRAMEWORK_ICONS[cat.icon];
                return (
                  <article
                    key={cat.number}
                    id={`framework-cat-${cat.number}`}
                    className="rounded-2xl border border-line bg-surface/80 p-5 sm:p-6 space-y-4 scroll-mt-28"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-line-soft pb-3.5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-gold/10 text-gold mt-0.5">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <span className="text-[11px] font-mono uppercase tracking-wider text-gold">
                            0{cat.number} · {cat.shortLabel}
                          </span>
                          <h3 className="font-heading text-xl sm:text-2xl text-fg leading-snug">{cat.title}</h3>
                        </div>
                      </div>
                      {cat.categoryBadges && cat.categoryBadges.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 shrink-0 pt-1">
                          {cat.categoryBadges.map((b) => (
                            <ServiceBadgePill key={b} badge={b} />
                          ))}
                        </div>
                      )}
                    </div>

                    <ol className="space-y-3.5">
                      {cat.items.map((item, idx) => (
                        <li key={item.name} className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-raised border border-line text-[11px] font-mono font-semibold text-gold">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-fg">{item.name}</p>
                              {item.badges?.map((b) => (
                                <ServiceBadgePill key={b} badge={b} />
                              ))}
                            </div>
                            <p className="mt-0.5 text-xs sm:text-sm text-fg-soft leading-relaxed">{item.description}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border-t border-line pt-6 space-y-4">
              <h2 className="font-heading heading-sub">{isAr ? "مشمول مجاناً" : "Included free"}</h2>
              <ul className="space-y-2.5">
                {free.map((service) => (
                  <li key={service.name} className="flex items-start gap-2.5 text-sm text-fg">
                    <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <span>
                      {(isAr && ARABIC_COMPLIMENTARY_NAMES[service.name]) || service.name}
                      {service.disclaimer && (
                        <span className="block text-xs text-fg-muted mt-0.5">{getServiceDisclaimer(service, locale)}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-line pt-6 space-y-4">
              <h2 className="font-heading heading-sub">{isAr ? "خدمات إضافية مدفوعة" : "Paid add-ons"}</h2>
              <ul className="divide-y divide-line-soft">
                {paid.map((addon) => (
                  <li key={addon.id} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                    <span className="flex items-start gap-2.5 text-fg">
                      <Plus className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>{(isAr && ARABIC_ADDONS_TRANSLATION[addon.id]) || addon.name}</span>
                    </span>
                    <span className="font-semibold text-gold tabular-nums shrink-0">
                      {priceLabel(addon.price, addon.type === "per_night" || addon.pricingType === "per_night")}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-fg-muted">
                {isAr ? "تختار الخدمات الإضافية أثناء حجز شقتك." : "Choose add-ons while booking your Flatel."}
              </p>
            </div>
          </section>
        )}

        {/* 5. Recommended flats */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className={sectionTitle}>{isAr ? "شقق مناسبة لك" : "Flatels that suit this stay"}</h2>
            <Link
              href={`${prefix}/properties?purpose=${purpose}`}
              className="text-sm font-semibold text-gold hover:text-fg inline-flex items-center gap-1.5"
            >
              <span>{isAr ? "عرض كل الشقق" : "See all Flatels"}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <div data-stagger className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0 no-scrollbar">
            {flats.map((room) => (
              <Link
                key={room.id}
                href={`${prefix}/properties/${room.slug}?purpose=${purpose}`}
                className="group snap-start shrink-0 w-[78%] sm:w-auto rounded-2xl overflow-hidden border border-line bg-surface/85 card-lift"
              >
                <div className="relative aspect-[16/11]">
                  <Image
                    src={flatImage(room)}
                    alt={room.title}
                    fill
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <p className="font-heading text-lg leading-tight">{room.title}</p>
                  <p className="flex items-center gap-3 text-xs text-fg-muted">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-gold" />
                      {isAr ? `حتى ${room.maxAdults} ضيوف` : `Up to ${room.maxAdults} guests`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-gold" />
                      {room.specs.bedrooms}
                    </span>
                  </p>
                  {room.branchSlug && (
                    <p className="flex items-center gap-1 text-xs text-fg-muted">
                      <MapPin className="w-3.5 h-3.5 text-gold" />
                      {(() => {
                        const pin = BRANCH_PINS.find((b) => b.slug === room.branchSlug);
                        return isAr ? pin?.nameAr : pin?.name;
                      })()}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-gold tabular-nums">
                    {isAr
                      ? `من ₹${room.basePricePerNight.toLocaleString("en-IN")} / ليلة`
                      : `from ₹${room.basePricePerNight.toLocaleString("en-IN")} / night`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Purpose-specific block */}
        <section>{extraBlock}</section>

        {/* 7. FAQ + closing CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div className="space-y-4">
            <h2 className={sectionTitle}>{isAr ? "أسئلة شائعة" : "Questions guests ask"}</h2>
            <div className="divide-y divide-line-soft border-y border-line-soft">
              {page.faq.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-sm sm:text-base font-medium text-fg">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-gold shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pt-2 text-sm text-fg-muted leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-surface/90 p-6 space-y-4 lg:sticky lg:top-28">
            <p className="font-heading text-2xl leading-snug">
              {isAr ? "جاهز لحجز إقامتك؟" : "Ready to book your stay?"}
            </p>
            <Link
              href={bookHref}
              className={cn(
                "w-full inline-flex items-center justify-center gap-2 px-5 min-h-[48px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-105 text-ink text-sm font-bold transition-all"
              )}
            >
              <span>{isAr ? "احجز الآن" : "Choose your Flatel"}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 min-h-[48px] rounded-xl border border-line-strong hover:border-gold text-sm font-semibold text-fg transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-gold" />
              <span>{isAr ? "تحدث معنا عبر واتساب" : "Ask on WhatsApp"}</span>
            </a>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}
