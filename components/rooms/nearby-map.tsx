"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ExternalLink, Loader2 } from "lucide-react";
import { BRANCH_PINS } from "@/lib/map/places";
import {
  buildFlagPinHtml,
  buildPlaceMarkerHtml,
  FLAG_PIN_ANCHOR,
  FLAG_PIN_SIZE,
} from "@/components/map/map-style";
import { useLeafletMap } from "@/components/map/use-leaflet-map";
import { BRAND_HEX } from "@/lib/design-tokens";

interface NearbyMapProps {
  branchSlug: string;
  branchName?: string;
  branchCoordinates?: [number, number] | null;
  googleMapsUrl?: string;
  destination?: {
    name: string;
    coordinates: [number, number];
    km?: number;
  } | null;
}

const HYDERABAD_CENTER: [number, number] = [17.3378, 78.486];

/** Gold-on-black map centred on a flat's branch, loaded only when scrolled near. */
export function NearbyMap({ branchSlug, branchName, branchCoordinates, googleMapsUrl, destination }: NearbyMapProps) {
  const isAr = usePathname()?.startsWith("/ar");
  const staticPin = BRANCH_PINS.find((b) => b.slug === branchSlug);
  const pinCoordinates = React.useMemo<[number, number] | null>(
    () => branchCoordinates ?? staticPin?.coordinates ?? null,
    [branchCoordinates, staticPin]
  );
  const pinLabel = branchName || staticPin?.name || "Flatel";
  const containerRef = React.useRef<HTMLDivElement>(null);

  const { map, L, tileError, tilesLoading } = useLeafletMap(containerRef, {
    center: pinCoordinates ?? HYDERABAD_CENTER,
    zoom: 15,
    lazy: true,
    scrollWheelZoomOnClick: true,
  });

  React.useEffect(() => {
    if (!map || !L || !pinCoordinates) return;
    const marker = L.marker(pinCoordinates, {
      icon: L.divIcon({
        className: "",
        html: buildFlagPinHtml({ active: true, id: branchSlug }),
        iconSize: FLAG_PIN_SIZE,
        iconAnchor: FLAG_PIN_ANCHOR,
      }),
      title: `Flatel ${pinLabel}`,
    }).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, L, pinCoordinates, branchSlug, pinLabel]);

  React.useEffect(() => {
    if (!map || !L || !pinCoordinates) return;

    if (!destination) {
      map.setView(pinCoordinates, 15, { animate: true });
      return;
    }

    const destMarker = L.marker(destination.coordinates, {
      icon: L.divIcon({
        className: "",
        html: buildPlaceMarkerHtml("transit"),
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      }),
      title: destination.name,
    }).addTo(map);

    const routeLine = L.polyline([pinCoordinates, destination.coordinates], {
      color: BRAND_HEX.gold,
      weight: 2.5,
      dashArray: "6 6",
      opacity: 0.85,
    }).addTo(map);

    const bounds = L.latLngBounds([pinCoordinates, destination.coordinates]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15, animate: true });

    return () => {
      destMarker.remove();
      routeLine.remove();
    };
  }, [map, L, pinCoordinates, destination]);

  return (
    <div className="relative h-[260px] lg:h-[340px] rounded-2xl overflow-hidden border border-line bg-canvas">
      <div
        ref={containerRef}
        className="absolute inset-0 z-0"
        role="region"
        aria-label={isAr ? `خريطة موقع ${staticPin?.nameAr ?? pinLabel}` : `Map of ${pinLabel}`}
      />

      {map && tilesLoading && !tileError && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <Loader2 className="w-5 h-5 animate-spin text-gold" />
        </div>
      )}

      {tileError && (
        <p className="absolute inset-x-3 top-3 z-20 p-2.5 rounded-lg bg-surface/95 border border-line-strong text-xs text-fg-soft">
          {isAr
            ? "تعذّر تحميل الخريطة حالياً. استخدم رابط خرائط Google للتوجيه."
            : "The map couldn’t load right now. Use the Google Maps link for directions."}
        </p>
      )}

      {googleMapsUrl && (
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-3 start-3 z-20 inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-full bg-canvas/90 border border-line-strong hover:border-gold text-xs font-semibold text-fg transition-colors shadow-sm"
        >
          <span>{isAr ? "افتح في خرائط Google" : "Open in Google Maps"}</span>
          <ExternalLink className="w-3.5 h-3.5 text-gold" />
        </a>
      )}
    </div>
  );
}
