"use client";

import * as React from "react";
import {
  MapPin,
  Search,
  X,
  Navigation,
  ExternalLink,
  Loader2,
  Hospital,
  Landmark,
  TrainFront,
} from "lucide-react";
import { NearbyMap } from "@/components/rooms/nearby-map";
import { BRANCH_PINS, MAP_PLACES, type PlaceCategory } from "@/lib/map/places";
import { distanceKm, type LatLng } from "@/lib/map/geo";
import type { BranchNearbyPlace } from "@/lib/constants";
import type { PlaceSearchResult } from "@/app/api/places/search/route";
import { cn } from "@/lib/utils";

interface NearbyDistanceFinderProps {
  branchSlug: string;
  branchName: string;
  branchCoordinates?: [number, number] | null;
  nearbyPlaces?: BranchNearbyPlace[];
  googleMapsUrl?: string;
  isAr?: boolean;
  className?: string;
}

type NearbyTab = "hospital" | "heritage" | "transit";

function estimateDriveMinutes(km: number): number {
  return Math.max(3, Math.round((km / 24) * 60));
}

/**
 * OYO-inspired "What's nearby?" section featuring:
 * - "Find distance from a place" live search input
 * - Category tabs (Hospitals, Places to visit, Transportation)
 * - Interactive Leaflet map highlighting the selected place & distance
 */
export function NearbyDistanceFinder({
  branchSlug,
  branchName,
  branchCoordinates,
  nearbyPlaces,
  googleMapsUrl,
  isAr = false,
  className,
}: NearbyDistanceFinderProps) {
  const [activeTab, setActiveTab] = React.useState<NearbyTab>("hospital");
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<PlaceSearchResult[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [selectedDestination, setSelectedDestination] = React.useState<{
    name: string;
    subtitle?: string;
    coordinates: LatLng | null;
    km: number;
    estimatedDriveMinutes: number;
  } | null>(null);

  const searchBoxRef = React.useRef<HTMLDivElement>(null);
  const skipNextLookupRef = React.useRef(false);

  const branchPin = React.useMemo(
    () => BRANCH_PINS.find((b) => b.slug === branchSlug) || BRANCH_PINS[0],
    [branchSlug]
  );

  const originCoordinates = React.useMemo<LatLng>(
    () => branchCoordinates ?? branchPin.coordinates,
    [branchCoordinates, branchPin.coordinates]
  );

  // Close autocomplete dropdown on outside click
  React.useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  // Debounced live lookup via /api/places/search
  React.useEffect(() => {
    if (skipNextLookupRef.current) {
      skipNextLookupRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/places/search?q=${encodeURIComponent(trimmed)}&branch=${encodeURIComponent(branchSlug)}&lat=${originCoordinates[0]}&lng=${originCoordinates[1]}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            success?: boolean;
            results?: PlaceSearchResult[];
          };
          if (data.success && Array.isArray(data.results)) {
            setResults(data.results);
            setDropdownOpen(true);
          }
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, branchSlug, originCoordinates]);

  // Places for the active category tab, sorted nearest-first from this branch
  const categorizedPlaces = React.useMemo(() => {
    const category: PlaceCategory = activeTab;
    const hasConfiguredPlaces = Array.isArray(nearbyPlaces) && nearbyPlaces.length > 0;

    if (hasConfiguredPlaces) {
      return nearbyPlaces
        .filter((p) => p.category === category)
        .map((place) => {
          const hasCoords =
            typeof place.latitude === "number" &&
            Number.isFinite(place.latitude) &&
            typeof place.longitude === "number" &&
            Number.isFinite(place.longitude);
          const coords: LatLng | null = hasCoords ? [place.latitude as number, place.longitude as number] : null;
          const km =
            typeof place.distanceKm === "number" && Number.isFinite(place.distanceKm)
              ? place.distanceKm
              : coords
                ? distanceKm(originCoordinates, coords)
                : 0;
          return {
            id: place.id,
            name: (isAr && place.nameAr) ? place.nameAr : place.name,
            coordinates: coords,
            km,
            estimatedDriveMinutes: estimateDriveMinutes(km),
          };
        })
        .sort((a, b) => a.km - b.km);
    }

    return MAP_PLACES.filter((p) => p.category === category)
      .map((place) => {
        const km = distanceKm(originCoordinates, place.coordinates);
        return {
          id: place.id,
          name: isAr ? place.nameAr : place.name,
          coordinates: place.coordinates as LatLng | null,
          km,
          estimatedDriveMinutes: estimateDriveMinutes(km),
        };
      })
      .sort((a, b) => a.km - b.km)
      .slice(0, 6);
  }, [activeTab, nearbyPlaces, originCoordinates, isAr]);

  const handleSelectPlace = (place: {
    name: string;
    subtitle?: string;
    coordinates: LatLng | null;
    km: number;
    estimatedDriveMinutes: number;
  }) => {
    skipNextLookupRef.current = true;
    setSelectedDestination(place);
    setQuery(place.name);
    setResults([]);
    setDropdownOpen(false);
  };

  const handleClearSearch = () => {
    setQuery("");
    setResults([]);
    setSelectedDestination(null);
    setDropdownOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      handleSelectPlace(results[0]);
    }
  };

  const tabs: Array<{
    id: NearbyTab;
    label: string;
    labelAr: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "hospital", label: "Hospitals", labelAr: "المستشفيات", icon: Hospital },
    { id: "heritage", label: "Places to visit", labelAr: "معالم الزيارة", icon: Landmark },
    { id: "transit", label: "Transportation", labelAr: "المواصلات", icon: TrainFront },
  ];

  const directionsHref = selectedDestination
    ? selectedDestination.coordinates
      ? `https://www.google.com/maps/dir/?api=1&origin=${originCoordinates[0]},${originCoordinates[1]}&destination=${selectedDestination.coordinates[0]},${selectedDestination.coordinates[1]}`
      : `https://www.google.com/maps/dir/?api=1&origin=${originCoordinates[0]},${originCoordinates[1]}&destination=${encodeURIComponent(selectedDestination.name)}`
    : googleMapsUrl;

  return (
    <section
      data-reveal
      className={cn("space-y-4", className)}
      aria-labelledby="location-heading"
    >
      <div>
        <h2 id="location-heading" className="font-heading text-fg heading-sub">
          {isAr ? "ما الذي يوجد بالقرب؟" : "What's nearby?"}
        </h2>
        <p className="text-xs text-fg-muted mt-0.5">
          {isAr
            ? `ابحث عن المسافة من فرع ${branchName} إلى أي معلم أو مستشفى في حيدر أباد.`
            : `Check the distance from Flatel ${branchName} to any place in Hyderabad.`}
        </p>
      </div>

      {/* Main Split: Left (Search + Tabs + List) | Right (Interactive Map) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-4">
          {/* Origin + "Find distance from a place" search box */}
          <div
            ref={searchBoxRef}
            className="relative rounded-2xl border border-line bg-surface/90 p-3.5 space-y-2.5 shadow-sm"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-fg">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold shrink-0">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="truncate">
                {isAr ? `فلاتيل — فرع ${branchName}` : `Flatel ${branchName}`}
              </span>
            </div>

            <form onSubmit={handleFormSubmit} className="relative">
              <label htmlFor={`distance-search-${branchSlug}`} className="sr-only">
                {isAr ? "ابحث عن المسافة من مكان" : "Find distance from a place"}
              </label>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted"
                aria-hidden="true"
              />
              <input
                id={`distance-search-${branchSlug}`}
                type="text"
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  if (next.trim().length < 2) {
                    setResults([]);
                    setSearching(false);
                    setDropdownOpen(false);
                  }
                  if (!next.trim()) setSelectedDestination(null);
                }}
                onFocus={() => {
                  if (results.length > 0) setDropdownOpen(true);
                }}
                placeholder={
                  isAr
                    ? "ابحث عن المسافة من مكان"
                    : "Find distance from a place"
                }
                className="w-full h-10 rounded-xl border border-control bg-canvas ps-9 pe-9 text-xs sm:text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:border-gold transition-colors"
              />
              {searching ? (
                <Loader2
                  className="absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gold"
                  aria-label="Searching"
                />
              ) : (
                query && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label={isAr ? "مسح البحث" : "Clear search"}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-fg-muted hover:text-fg cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </form>

            {/* Autocomplete suggestions dropdown */}
            {dropdownOpen && results.length > 0 && (
              <ul
                role="listbox"
                aria-label={isAr ? "نتائج البحث عن الأماكن" : "Place search results"}
                className="absolute inset-x-0 top-full mt-1.5 z-30 rounded-2xl border border-line-strong bg-surface shadow-2xl divide-y divide-line-soft max-h-60 overflow-y-auto"
              >
                {results.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectPlace(item)}
                      className="w-full px-3.5 py-2.5 text-start flex items-center justify-between gap-3 hover:bg-raised transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="block text-xs font-medium text-fg truncate">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-fg-muted truncate">
                          {item.subtitle}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-gold tabular-nums">
                        {item.km.toFixed(1)} {isAr ? "كم" : "km"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Selected place distance summary card */}
            {selectedDestination && (
              <div className="rounded-xl border border-gold/40 bg-raised/85 px-3 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-fg truncate">
                    <Navigation className="h-3.5 w-3.5 text-gold shrink-0" aria-hidden="true" />
                    <span className="truncate">{selectedDestination.name}</span>
                  </div>
                  <p className="text-[11px] text-fg-muted mt-0.5">
                    {isAr
                      ? `المسافة المباشرة: ${selectedDestination.km.toFixed(1)} كم · القيادة التقريبية ~${selectedDestination.estimatedDriveMinutes} دقيقة`
                      : `${selectedDestination.km.toFixed(1)} km straight-line · ~${selectedDestination.estimatedDriveMinutes} min drive`}
                  </p>
                </div>
                {directionsHref && (
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-gold px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-gold-bright transition-colors"
                  >
                    <span>{isAr ? "الاتجاهات" : "Route"}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Category Tabs (Hospitals | Places to visit | Transportation) */}
          <div
            role="tablist"
            aria-label={isAr ? "فئات الأماكن القريبة" : "Nearby place categories"}
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line-soft"
          >
            {tabs.map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 pb-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer",
                    isActive
                      ? "border-gold text-gold"
                      : "border-transparent text-fg-muted hover:text-fg"
                  )}
                >
                  <IconComp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? tab.labelAr : tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Places List for Active Category */}
          {categorizedPlaces.length === 0 ? (
            <p className="py-5 text-xs text-fg-muted border-b border-line-soft">
              {isAr
                ? "لا توجد أماكن مضافة ضمن هذه الفئة لهذا الفرع."
                : "No places listed in this category for this branch yet."}
            </p>
          ) : (
            <ul className="divide-y divide-line-soft border-b border-line-soft text-xs">
              {categorizedPlaces.map((place) => {
                const isSelected = selectedDestination?.name === place.name;
                return (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className={cn(
                        "w-full px-3 py-2.5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer rounded-lg",
                        isSelected ? "bg-raised/90" : "hover:bg-surface/80"
                      )}
                    >
                      <span className="text-fg font-medium text-xs truncate">
                        {place.name}
                      </span>
                      <span className="font-sans text-xs text-gold shrink-0 font-semibold tabular-nums">
                        {place.km.toFixed(1)} {isAr ? "كم" : "kms"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right: Interactive Leaflet Map */}
        <div className="lg:col-span-6">
          <NearbyMap
            branchSlug={branchSlug}
            branchName={branchName}
            branchCoordinates={originCoordinates}
            googleMapsUrl={directionsHref || googleMapsUrl}
            destination={
              selectedDestination?.coordinates
                ? {
                    name: selectedDestination.name,
                    coordinates: selectedDestination.coordinates,
                    km: selectedDestination.km,
                  }
                : null
            }
          />
        </div>
      </div>
    </section>
  );
}
