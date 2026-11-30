/**
 * Flatel map data: branch pins and nearby places (hospitals, heritage & shopping).
 *
 * Place coordinates were looked up from OpenStreetMap Nominatim on 2026-10-28.
 * Every entry is `verified: false` until the Flatel team confirms it on the ground.
 */
import { BRANCH_PROFILES } from "@/lib/branch-data";
import { distanceKm, type LatLng } from "./geo";

export type PlaceCategory = "hospital" | "heritage" | "transit";

export interface MapPlace {
  id: string;
  name: string;
  nameAr: string;
  category: PlaceCategory;
  coordinates: LatLng;
  verified: boolean;
  source: string;
}

const BRANCH_NAMES_AR: Record<string, string> = {
  "moghal-pura": "مغل بورا",
  "barkas-salala": "باركاس صلالة",
};

export const BRANCH_PINS: Array<{ slug: string; name: string; nameAr: string; coordinates: LatLng }> =
  Object.values(BRANCH_PROFILES).map((b) => ({
    slug: b.slug,
    name: b.name,
    nameAr: BRANCH_NAMES_AR[b.slug] ?? b.name,
    coordinates: b.coordinates,
  }));

export const MAP_PLACES: MapPlace[] = [
  // Hospitals
  {
    id: "princess-esra",
    name: "Princess Esra Hospital",
    nameAr: "مستشفى برنسيس إسراء",
    category: "hospital",
    coordinates: [17.3564481, 78.4741711],
    verified: false,
    source: "Nominatim: Princess Esra Hospital, Charminar Road, Panjeshah, Moghalpura",
  },
  {
    id: "princess-durru-shehvar",
    name: "Princess Durru Shehvar Children's & General Hospital",
    nameAr: "مستشفى برنسيس در الشهوار",
    category: "hospital",
    coordinates: [17.367312, 78.4826575],
    verified: false,
    source: "Nominatim: Princess Durru Shehvar Children's And General Hospital, Purani Haveli Road",
  },
  {
    id: "owaisi",
    name: "Owaisi Hospital & Research Centre",
    nameAr: "مستشفى ومركز أبحاث أويسي",
    category: "hospital",
    coordinates: [17.340848, 78.5067444],
    verified: false,
    source: "Nominatim: Owaisi Hospital and Research Centre, Kanchanbagh",
  },
  {
    id: "apollo-drdo",
    name: "Apollo DRDO Hospital",
    nameAr: "مستشفى أبولو DRDO",
    category: "hospital",
    coordinates: [17.3421825, 78.5073095],
    verified: false,
    source: "Nominatim: Apollo DRDO Hospital, Inner Ring Road, Kanchanbagh",
  },
  {
    id: "aware-global",
    name: "Aware Global Hospital",
    nameAr: "مستشفى أوير غلوبال",
    category: "hospital",
    coordinates: [17.345958, 78.5399126],
    verified: false,
    source: "Nominatim: Aware Gleneagles Global Hospital, Road No 4, LB Nagar",
  },
  {
    id: "yashoda",
    name: "Yashoda Hospitals",
    nameAr: "مستشفيات ياشودا",
    category: "hospital",
    coordinates: [17.4245627, 78.4569401],
    verified: false,
    source: "Nominatim: Yashoda Hospital, Raj Bhavan Road, Khairatabad",
  },
  {
    id: "virinchi",
    name: "Virinchi Hospitals",
    nameAr: "مستشفيات فيرينتشي",
    category: "hospital",
    coordinates: [17.4080948, 78.4514943],
    verified: false,
    source: "Nominatim: Virinchi Hospitals, Road Number 1, Masab Tank",
  },
  {
    id: "gandhi",
    name: "Gandhi Hospital",
    nameAr: "مستشفى غاندي",
    category: "hospital",
    coordinates: [17.4231228, 78.5034539],
    verified: false,
    source: "Nominatim: Gandhi Hospital, Boyiguda Road, Musheerabad",
  },
  {
    id: "kims",
    name: "KIMS Hospitals",
    nameAr: "مستشفيات كيمز (KIMS)",
    category: "hospital",
    coordinates: [17.4372705, 78.4826822],
    verified: false,
    source: "Nominatim: KIMS Hospital, Minister's Road, Secunderabad",
  },
  {
    id: "apollo-jubilee-hills",
    name: "Apollo Hospitals, Jubilee Hills",
    nameAr: "مستشفيات أبولو، جوبيلي هيلز",
    category: "hospital",
    coordinates: [17.4149358, 78.4131784],
    verified: false,
    source: "Nominatim: Apollo Hospitals, Road Number 3, Film Nagar, Jubilee Hills",
  },
  // Heritage & shopping
  {
    id: "charminar",
    name: "Charminar",
    nameAr: "تشارمينار",
    category: "heritage",
    coordinates: [17.3616024, 78.4746421],
    verified: false,
    source: "Nominatim: Charminar, Charminar Circle, Khilwat",
  },
  {
    id: "mecca-masjid",
    name: "Mecca Masjid",
    nameAr: "مسجد مكة",
    category: "heritage",
    coordinates: [17.36066, 78.4736063],
    verified: false,
    source: "Nominatim: Mecca Masjid, Charminar Road, Khilwat",
  },
  {
    id: "laad-bazaar",
    name: "Laad Bazaar",
    nameAr: "سوق لاد بازار",
    category: "heritage",
    coordinates: [17.3625085, 78.4729754],
    verified: false,
    source: "Nominatim: Laad Bazaar, Khilwat",
  },
  {
    id: "chowmahalla",
    name: "Chowmahalla Palace",
    nameAr: "قصر تشوماهالا",
    category: "heritage",
    coordinates: [17.3575817, 78.4717055],
    verified: false,
    source: "Nominatim: Chowmahalla Palace, Khilwat Road",
  },
  {
    id: "salar-jung",
    name: "Salar Jung Museum",
    nameAr: "متحف سالار جونغ",
    category: "heritage",
    coordinates: [17.371392, 78.4801498],
    verified: false,
    source: "Nominatim: Salar Jung Museum, Darul Shifa Road",
  },
  {
    id: "falaknuma",
    name: "Falaknuma Palace",
    nameAr: "قصر فلكنما",
    category: "heritage",
    coordinates: [17.3318413, 78.4658488],
    verified: false,
    source: "Nominatim: Falaknuma Palace, Falaknuma Road",
  },
  // Transportation hubs
  {
    id: "chandrayangutta-flyover",
    name: "Chandrayangutta Flyover Junction",
    nameAr: "تقاطع جسر تشاندرايانجوتا",
    category: "transit",
    coordinates: [17.3264, 78.4819],
    verified: false,
    source: "Nominatim: Chandrayangutta Cross Roads, Hyderabad",
  },
  {
    id: "falaknuma-station",
    name: "Falaknuma Railway Station",
    nameAr: "محطة قطار فلكنما",
    category: "transit",
    coordinates: [17.3358, 78.4706],
    verified: false,
    source: "Nominatim: Falaknuma Railway Station, Hyderabad",
  },
  {
    id: "mgbs-bus-station",
    name: "Mahatma Gandhi Bus Station (MGBS)",
    nameAr: "محطة حافلات المهاتما غاندي (MGBS)",
    category: "transit",
    coordinates: [17.3782, 78.4807],
    verified: false,
    source: "Nominatim: Mahatma Gandhi Bus Station, Imlibun, Hyderabad",
  },
  {
    id: "mgbs-metro",
    name: "MGBS Metro Station",
    nameAr: "محطة مترو MGBS",
    category: "transit",
    coordinates: [17.3795, 78.4809],
    verified: false,
    source: "Nominatim: MGBS Interchange Metro Station, Hyderabad",
  },
  {
    id: "kacheguda-station",
    name: "Kacheguda Railway Station",
    nameAr: "محطة قطار كاتشيجودا",
    category: "transit",
    coordinates: [17.3887, 78.4979],
    verified: false,
    source: "Nominatim: Kacheguda Railway Station, Hyderabad",
  },
  {
    id: "nampally-station",
    name: "Hyderabad Deccan (Nampally) Station",
    nameAr: "محطة قطار حيدر أباد ديكان (نامبالي)",
    category: "transit",
    coordinates: [17.3917, 78.4673],
    verified: false,
    source: "Nominatim: Hyderabad Deccan Railway Station, Nampally",
  },
  {
    id: "rgia-airport",
    name: "Rajiv Gandhi Intl Airport (HYD)",
    nameAr: "مطار راجيف غاندي الدولي (HYD)",
    category: "transit",
    coordinates: [17.2403, 78.4294],
    verified: false,
    source: "Nominatim: Rajiv Gandhi International Airport, Shamshabad, Hyderabad",
  },
];

/** The places closest to a branch, nearest first, with straight-line distance in km. */
export function nearbyPlaces(branchSlug: string, limit: number): Array<MapPlace & { km: number }> {
  const branch = BRANCH_PINS.find((b) => b.slug === branchSlug);
  if (!branch) return [];
  return MAP_PLACES.map((place) => ({ ...place, km: distanceKm(branch.coordinates, place.coordinates) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}
