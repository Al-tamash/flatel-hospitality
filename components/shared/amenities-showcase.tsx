"use client";

import * as React from "react";
import {
  Wifi,
  AirVent,
  Tv,
  Flame,
  Refrigerator,
  Droplets,
  Zap,
  ArrowUpDown,
  Car,
  ShieldCheck,
  Broom,
  ChevronDown,
  ChevronUp,
  Check,
  type LucideIcon,
} from "lucide-react";
import {
  ALL_AMENITIES_LIST,
  ARABIC_AMENITIES_TRANSLATIONS,
  HIGHLIGHTS_ITEMS,
} from "@/components/amenities-section";
import { findCatalogAmenity } from "@/lib/amenities-catalog";
import type { Amenity } from "@/lib/mock-rooms";
import { cn } from "@/lib/utils";

interface DisplayAmenity {
  id: string;
  name: string;
  detail?: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AmenitiesShowcaseProps {
  isAr?: boolean;
  roomAmenities?: Amenity[];
  onOpenDetails?: () => void;
  title?: string;
  subtitle?: string;
  initialCount?: number;
  className?: string;
}

const ICON_BY_NAME: Array<{ match: string[]; icon: LucideIcon }> = [
  { match: ["wi-fi", "wifi", "broadband"], icon: Wifi },
  { match: ["ac", "air condition", "split air"], icon: AirVent },
  { match: ["tv", "android tv", "smart tv"], icon: Tv },
  { match: ["kitchen", "stove", "gas"], icon: Flame },
  { match: ["refrigerator", "fridge"], icon: Refrigerator },
  { match: ["geyser", "hot water", "water"], icon: Droplets },
  { match: ["power", "inverter", "backup"], icon: Zap },
  { match: ["elevator", "lift"], icon: ArrowUpDown },
  { match: ["parking", "car"], icon: Car },
  { match: ["security", "cctv", "safety"], icon: ShieldCheck },
  { match: ["housekeeping", "cleaning", "sanitiz"], icon: Broom },
];

function resolveIcon(name: string): React.ComponentType<{ className?: string }> {
  const lower = name.toLowerCase();
  for (const entry of ICON_BY_NAME) {
    if (entry.match.some((m) => lower.includes(m))) {
      return entry.icon;
    }
  }
  return Check;
}

function normalizeAmenityKey(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("wi-fi") || lower.includes("wifi")) return "wifi";
  if (lower.includes("air condition") || lower === "ac") return "ac";
  if (lower.includes("tv")) return "tv";
  if (lower.includes("refrigerator") || lower.includes("fridge")) return "fridge";
  if (lower.includes("geyser") || lower.includes("hot water")) return "geyser";
  if (lower.includes("ro ") || lower.includes("purifier") || lower.includes("water supply")) return "ro";
  if (lower.includes("inverter") || lower.includes("power backup")) return "inverter";
  if (lower.includes("kitchen") || lower.includes("stove")) return "stove";
  if (lower.includes("housekeeping")) return "housekeeping";
  if (lower.includes("washer") || lower.includes("laundry")) return "washer";
  if (lower.includes("elevator") || lower.includes("lift")) return "elevator";
  if (lower.includes("parking")) return "parking";
  return lower.replace(/[^a-z0-9]+/g, "-");
}

/**
 * Clean icon-first Amenities grid with inline Show More / Show Less expansion.
 * Shared across Property/Room and Branch detail pages.
 */
export function AmenitiesShowcase({
  isAr = false,
  roomAmenities,
  onOpenDetails,
  title,
  subtitle,
  initialCount = 6,
  className,
}: AmenitiesShowcaseProps) {
  const [expanded, setExpanded] = React.useState(false);

  const allAmenities = React.useMemo<DisplayAmenity[]>(() => {
    const merged: DisplayAmenity[] = [];
    const seenKeys = new Set<string>();

    // When flat-specific amenities are supplied from the dashboard/unit record,
    // render ONLY those configured amenities (never append unconfigured hardcoded items).
    if (roomAmenities !== undefined) {
      for (const item of roomAmenities) {
        const catalogItem = findCatalogAmenity(item.name);
        const key = catalogItem?.id || normalizeAmenityKey(item.name);
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);

        const matchedMaster = ALL_AMENITIES_LIST.find((m) => m.id === key);
        const arTrans = isAr
          ? (catalogItem ? { name: catalogItem.nameAr, detail: catalogItem.detailAr } : ARABIC_AMENITIES_TRANSLATIONS[key])
          : undefined;

        merged.push({
          id: key,
          name: arTrans?.name || item.name,
          detail: arTrans?.detail || item.description,
          icon: matchedMaster?.icon || resolveIcon(catalogItem?.name || item.name),
        });
      }
      return merged;
    }

    // Fallback catalog mode (only when no unit/branch amenities are passed)
    for (const highlight of HIGHLIGHTS_ITEMS) {
      if (seenKeys.has(highlight.id)) continue;
      seenKeys.add(highlight.id);
      const arTrans = isAr ? ARABIC_AMENITIES_TRANSLATIONS[highlight.id] : undefined;
      merged.push({
        id: highlight.id,
        name: arTrans?.name || highlight.name,
        detail: arTrans?.detail || highlight.detail,
        icon: highlight.icon,
      });
    }

    for (const master of ALL_AMENITIES_LIST) {
      if (seenKeys.has(master.id)) continue;
      seenKeys.add(master.id);
      const arTrans = isAr ? ARABIC_AMENITIES_TRANSLATIONS[master.id] : undefined;
      merged.push({
        id: master.id,
        name: arTrans?.name || master.name,
        detail: arTrans?.detail || master.detail,
        icon: master.icon,
      });
    }

    const extras: Array<{ id: string; name: string; nameAr: string; icon: LucideIcon }> = [
      { id: "elevator", name: "Passenger Elevator", nameAr: "مصعد كهربائي", icon: ArrowUpDown },
      { id: "parking", name: "Dedicated Free Parking", nameAr: "مواقف سيارات مجانية", icon: Car },
    ];
    for (const extra of extras) {
      if (!seenKeys.has(extra.id)) {
        seenKeys.add(extra.id);
        merged.push({
          id: extra.id,
          name: isAr ? extra.nameAr : extra.name,
          icon: extra.icon,
        });
      }
    }

    return merged;
  }, [roomAmenities, isAr]);

  if (allAmenities.length === 0) {
    return null;
  }

  const visibleItems = expanded ? allAmenities : allAmenities.slice(0, initialCount);
  const hiddenCount = Math.max(0, allAmenities.length - initialCount);

  return (
    <section data-reveal className={cn("space-y-4", className)} aria-labelledby="amenities-heading">
      <div className="flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <h2 id="amenities-heading" className="font-heading text-fg heading-sub">
            {title || (isAr ? "المزايا والتجهيزات المشمولة" : "Amenities")}
          </h2>
          <p className="text-xs text-fg-muted mt-0.5">
            {subtitle ||
              (isAr
                ? "مشمولة مجاناً في سعر إقامتك دون أي رسوم إضافية."
                : "Included in your stay at no extra charge.")}
          </p>
        </div>

        {onOpenDetails && (
          <button
            type="button"
            onClick={onOpenDetails}
            className="text-xs font-semibold text-gold hover:text-fg cursor-pointer flex items-center gap-1 transition-colors"
          >
            <span>{isAr ? "عرض التفاصيل الكاملة" : "View categorized details"}</span>
            <span className={cn(isAr && "rotate-180")}>→</span>
          </button>
        )}
      </div>

      {/* Simple flat 2-col mobile / 3-col desktop icon + label grid (no cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3.5 pt-1">
        {visibleItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <div key={item.id} className="flex items-center gap-2.5 py-0.5">
              <IconComponent
                className="h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0 text-gold"
                aria-hidden="true"
              />
              <span className="min-w-0 text-xs sm:text-sm font-normal text-fg-soft leading-snug">
                {item.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Inline Show More / Show Less toggle matching OYO interaction */}
      {hiddenCount > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gold hover:text-gold-bright transition-colors cursor-pointer py-1"
          >
            {expanded ? (
              <>
                <span>{isAr ? "عرض أقل" : "Show Less"}</span>
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>
                  {isAr
                    ? `عرض المزيد (+${hiddenCount} ميزة)`
                    : `Show More (+${hiddenCount})`}
                </span>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
