import { NextRequest, NextResponse } from "next/server";
import { BRANCH_PINS, MAP_PLACES } from "@/lib/map/places";
import { distanceKm, type LatLng } from "@/lib/map/geo";

export interface PlaceSearchResult {
  id: string;
  name: string;
  subtitle: string;
  coordinates: LatLng;
  km: number;
  estimatedDriveMinutes: number;
  source: "local" | "osm";
}

function estimateDriveMinutes(km: number): number {
  // Conservative Hyderabad city-traffic estimate (~24 km/h average, minimum 3 mins)
  return Math.max(3, Math.round((km / 24) * 60));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const branchSlug = (searchParams.get("branch") || "moghal-pura").trim().toLowerCase();
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");

  const branchPin =
    BRANCH_PINS.find((b) => b.slug === branchSlug) || BRANCH_PINS[0];

  const parsedLat = latParam !== null && latParam !== "" ? Number(latParam) : NaN;
  const parsedLng = lngParam !== null && lngParam !== "" ? Number(lngParam) : NaN;
  const originCoordinates: LatLng =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180
      ? [parsedLat, parsedLng]
      : branchPin.coordinates;

  if (!query || query.length < 2) {
    return NextResponse.json({
      success: true,
      branch: branchPin.slug,
      results: [],
    });
  }

  const normalizedQuery = query.toLowerCase();

  // 1. Instant local matches from curated Hyderabad landmarks & transit hubs
  const localMatches: PlaceSearchResult[] = MAP_PLACES.filter(
    (place) =>
      place.name.toLowerCase().includes(normalizedQuery) ||
      place.nameAr.includes(query)
  ).map((place) => {
    const km = distanceKm(originCoordinates, place.coordinates);
    return {
      id: place.id,
      name: place.name,
      subtitle:
        place.category === "hospital"
          ? "Hospital & Medical"
          : place.category === "transit"
            ? "Transportation Hub"
            : "Heritage & Landmark",
      coordinates: place.coordinates,
      km,
      estimatedDriveMinutes: estimateDriveMinutes(km),
      source: "local",
    };
  });

  // 2. Live OpenStreetMap Nominatim lookup scoped around Hyderabad for arbitrary addresses/places
  let remoteMatches: PlaceSearchResult[] = [];
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const searchQuery = normalizedQuery.includes("hyderabad")
      ? query
      : `${query}, Hyderabad, Telangana`;

    const nominatimUrl = new URL("https://nominatim.openstreetmap.org/search");
    nominatimUrl.searchParams.set("format", "json");
    nominatimUrl.searchParams.set("limit", "5");
    nominatimUrl.searchParams.set("countrycodes", "in");
    nominatimUrl.searchParams.set("viewbox", "78.20,17.65,78.70,17.15");
    nominatimUrl.searchParams.set("q", searchQuery);

    const response = await fetch(nominatimUrl.toString(), {
      headers: {
        "User-Agent": "FlatelHospitality/1.0 (https://www.flatel.in)",
        "Accept-Language": "en",
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const items = (await response.json()) as Array<{
        place_id?: number | string;
        display_name?: string;
        lat?: string;
        lon?: string;
        type?: string;
      }>;

      remoteMatches = items
        .map((item) => {
          const lat = Number(item.lat);
          const lon = Number(item.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
          const coords: LatLng = [lat, lon];
          const km = distanceKm(originCoordinates, coords);
          const rawName = (item.display_name || "").split(",")[0]?.trim() || query;
          const subtitleParts = (item.display_name || "")
            .split(",")
            .slice(1, 3)
            .map((s) => s.trim())
            .filter(Boolean);

          return {
            id: `osm-${item.place_id ?? `${lat}-${lon}`}`,
            name: rawName,
            subtitle: subtitleParts.join(", ") || "Hyderabad, Telangana",
            coordinates: coords,
            km,
            estimatedDriveMinutes: estimateDriveMinutes(km),
            source: "osm" as const,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    }
  } catch {
    // Gracefully rely on local Hyderabad matches when offline or timed out
  }

  // Merge and deduplicate by close name/proximity
  const combined: PlaceSearchResult[] = [...localMatches];
  for (const remote of remoteMatches) {
    const duplicate = combined.some(
      (existing) =>
        existing.name.toLowerCase() === remote.name.toLowerCase() ||
        distanceKm(existing.coordinates, remote.coordinates) < 0.15
    );
    if (!duplicate) {
      combined.push(remote);
    }
  }

  combined.sort((a, b) => a.km - b.km);

  return NextResponse.json({
    success: true,
    branch: branchPin.slug,
    results: combined.slice(0, 6),
  });
}
