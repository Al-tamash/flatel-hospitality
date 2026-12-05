"use client";

import * as React from "react";
import {
  Activity,
  Baby,
  BedDouble,
  Car,
  Compass,
  HeartPulse,
  Home,
  Map,
  PhoneCall,
  Shirt,
  ShoppingBag,
  Ticket,
  Tv,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type {
  FrameworkIconKey,
  ServiceBadge,
  ServiceFrameworkSection,
} from "@/lib/purpose/service-framework";
import { FRAMEWORK_ITEM_ICONS } from "@/components/purpose/framework-item-icons";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<FrameworkIconKey, LucideIcon> = {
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

function FrameworkBadge({ badge }: { badge: ServiceBadge }) {
  if (badge === "FREE") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-400/30">
        Free
      </span>
    );
  }
  if (badge === "FREE COORDINATION") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-400/25">
        Free Coordination
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-gold/12 text-gold border border-gold/35">
      Paid
    </span>
  );
}

interface ServiceFrameworkLedgerProps {
  framework: ServiceFrameworkSection;
  isAr: boolean;
}

export function ServiceFrameworkLedger({
  framework,
  isAr,
}: ServiceFrameworkLedgerProps) {
  const [activeCategory, setActiveCategory] = React.useState<number>(
    framework.categories[0]?.number ?? 1
  );

  React.useEffect(() => {
    const elements = framework.categories
      .map((cat) => document.getElementById(`framework-cat-${cat.number}`))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          const num = Number(
            visible[0].target.id.replace("framework-cat-", "")
          );
          if (!Number.isNaN(num)) {
            setActiveCategory(num);
          }
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [framework.categories]);

  const totalItems = framework.categories.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );

  return (
    <section
      className="space-y-8 sm:space-y-10"
      aria-labelledby="service-framework-heading"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2 max-w-2xl min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2
              id="service-framework-heading"
              className="font-heading text-3xl sm:text-4xl text-fg font-normal leading-tight"
            >
              {isAr ? "ما يشمله حجزك" : "What\u2019s included in your stay"}
            </h2>
            {framework.overallBadge && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-400/30">
                {framework.overallBadge === "ALL COMPLIMENTARY"
                  ? "All Complimentary"
                  : framework.overallBadge}
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base text-fg-soft leading-relaxed">
            {framework.subtitle}
          </p>
        </div>
        <p className="text-xs sm:text-sm text-fg-muted shrink-0 tabular-nums">
          {isAr
            ? `${framework.categories.length} فئات، ${totalItems} خدمة`
            : `${framework.categories.length} categories, ${totalItems} services`}
        </p>
      </div>

      {/* Mobile & Tablet Sticky Horizontal Quick-Jump Strip (All categories remain visible below) */}
      <nav
        aria-label={isAr ? "فئات الخدمات" : "Service categories"}
        className="lg:hidden sticky top-[66px] sm:top-[74px] z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 py-2.5 bg-canvas/95 backdrop-blur-sm border-y border-line-soft overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-2 w-max">
          {framework.categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon];
            const isActive = activeCategory === cat.number;
            return (
              <a
                key={cat.number}
                href={`#framework-cat-${cat.number}`}
                onClick={() => setActiveCategory(cat.number)}
                className={cn(
                  "inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-surface border-gold text-fg"
                    : "bg-transparent border-line text-fg-soft hover:border-line-strong hover:text-fg"
                )}
              >
                <Icon className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                <span>{cat.shortLabel}</span>
                <span className="text-xs text-fg-muted tabular-nums">
                  {cat.items.length}
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Split Concierge Ledger: Sticky Left Index (Desktop) + All 5 Visible Categories (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] gap-8 lg:gap-12 xl:gap-16 items-start">
        {/* Desktop Sticky Index Rail */}
        <aside className="hidden lg:block lg:sticky lg:top-28">
          <nav
            aria-label={isAr ? "فئات الخدمات" : "Service categories"}
            className="flex flex-col border-t border-line"
          >
            {framework.categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon];
              const isActive = activeCategory === cat.number;
              return (
                <a
                  key={cat.number}
                  href={`#framework-cat-${cat.number}`}
                  onClick={() => setActiveCategory(cat.number)}
                  className={cn(
                    "group flex items-center justify-between gap-3 py-4 ps-4 pe-3 border-b border-line-soft border-s transition-colors",
                    isActive
                      ? "bg-surface/90 border-s-gold text-fg"
                      : "bg-transparent border-s-transparent text-fg-muted hover:bg-surface/50 hover:text-fg"
                  )}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive
                          ? "text-gold"
                          : "text-fg-muted group-hover:text-gold"
                      )}
                      aria-hidden="true"
                    />
                    <span className="font-heading text-lg leading-snug truncate">
                      {cat.shortLabel}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "text-xs tabular-nums shrink-0",
                      isActive ? "text-gold" : "text-fg-muted"
                    )}
                  >
                    {cat.items.length}
                  </span>
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Full Open Concierge Ledger — All 5 Categories Always Visible */}
        <div className="min-w-0 space-y-12 sm:space-y-14">
          {framework.categories.map((cat) => {
            const CatIcon = CATEGORY_ICONS[cat.icon];
            return (
              <article
                key={cat.number}
                id={`framework-cat-${cat.number}`}
                className="scroll-mt-36 lg:scroll-mt-28 border-t border-line-strong pt-6 sm:pt-7"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between gap-2.5 sm:gap-3 pb-4 border-b border-line">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <CatIcon
                      className="w-5 h-5 text-gold shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-xl sm:text-[28px] text-fg font-normal leading-tight">
                      {cat.title}
                    </h3>
                  </div>

                  {cat.categoryBadges && cat.categoryBadges.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {cat.categoryBadges.map((b) => (
                        <FrameworkBadge key={b} badge={b} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Open Hairline Ledger Rows (Icon + Name + Description) */}
                <ul className="divide-y divide-line-soft">
                  {cat.items.map((item) => {
                    const ItemIcon = FRAMEWORK_ITEM_ICONS[item.icon];
                    return (
                      <li
                        key={item.name}
                        className="py-4 sm:py-5 grid grid-cols-[20px_minmax(0,1fr)] md:grid-cols-[20px_minmax(0,220px)_minmax(0,1fr)] xl:grid-cols-[20px_minmax(0,250px)_minmax(0,1fr)] gap-x-4 gap-y-1.5 md:gap-x-6 items-start"
                      >
                        <ItemIcon
                          className="w-5 h-5 text-gold shrink-0 mt-0.5"
                          aria-hidden="true"
                        />

                        <div className="min-w-0 flex flex-wrap items-center gap-2">
                          <p className="text-sm sm:text-[15px] font-semibold text-fg leading-snug">
                            {item.name}
                          </p>
                          {item.badges?.map((b) => (
                            <FrameworkBadge key={b} badge={b} />
                          ))}
                        </div>

                        <p className="col-start-2 md:col-start-3 text-xs sm:text-sm text-fg-soft leading-relaxed">
                          {item.description}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
