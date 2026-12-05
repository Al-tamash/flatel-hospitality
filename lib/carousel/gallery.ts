/** Turn a flat's gallery into carousel images without inventing photos. */
import type { CarouselImage } from "@/components/media/photo-carousel";

export const GALLERY_FALLBACK_IMAGE = "/images/flats/flat-1bhk-luxury.jpg";

/** Photos the flat page grid is designed around: one large photo plus four tiles. */
export const GALLERY_MIN_PHOTOS = 5;

const CATEGORY_AR_LABELS: Record<string, string> = {
  Room: "الغرفة",
  "Living Area": "منطقة المعيشة",
  Bedroom: "غرفة النوم",
  Kitchen: "المطبخ",
  Washroom: "الحمام",
  Bathroom: "الحمام",
  Lobby: "اللوبي",
  Reception: "الاستقبال",
  Facade: "الواجهة",
  Entrance: "المدخل",
  Exterior: "الواجهة والمبنى",
  "Dining Lounge": "صالة الطعام",
  Interior: "التصميم الداخلي",
};

/** Normalize category names (e.g. Bathroom -> Washroom) and localize when Arabic. */
export function normalizeGalleryCategory(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.toLowerCase() === "bathroom") return "Washroom";
  return trimmed;
}

export function getGalleryCategoryLabel(category: string, isAr: boolean): string {
  const normalized = normalizeGalleryCategory(category) ?? category;
  if (isAr) return CATEGORY_AR_LABELS[normalized] ?? normalized;
  return normalized;
}

/** Infer a space category from known local asset filenames when DB rows omit metadata. */
export function inferCategoryFromPhotoUrl(url: string): string | undefined {
  const lower = url.toLowerCase();
  if (lower.includes("kitchen")) return "Kitchen";
  if (lower.includes("bathroom") || lower.includes("washroom")) return "Washroom";
  if (lower.includes("bedroom")) return "Bedroom";
  if (lower.includes("lobby")) return "Lobby";
  if (lower.includes("reception")) return "Reception";
  if (lower.includes("entrance")) return "Entrance";
  if (lower.includes("facade") || lower.includes("branch-")) return "Exterior";
  if (lower.includes("flat-")) return "Room";
  return undefined;
}

export function buildGalleryItems(
  images: Array<{ url?: string; alt?: string; category?: string }> | undefined,
  title: string
): CarouselImage[] {
  const real = (images ?? [])
    .filter((img) => Boolean(img.url))
    .map((img) => {
      const url = img.url as string;
      const cat = normalizeGalleryCategory(img.category) ?? inferCategoryFromPhotoUrl(url);
      return {
        url,
        alt: img.alt || title,
        ...(cat ? { category: cat } : {}),
      };
    });
  return real.length > 0 ? real : [{ url: GALLERY_FALLBACK_IMAGE, alt: title, category: "Room" }];
}

export interface GalleryPhoto {
  url: string;
  alt: string;
  category?: string;
  /** True for stand-in photos shown until the flat has enough of its own (internal flag, never shown to guests). */
  placeholder?: boolean;
}

type PlaceholderKind = "living" | "bedroom" | "kitchen" | "bathroom" | "view";

interface PlaceholderSource {
  url: string;
  kind: PlaceholderKind;
}

const KIND_LABEL: Record<PlaceholderKind, { en: string; ar: string; category: string }> = {
  living: { en: "living area", ar: "منطقة المعيشة", category: "Living Area" },
  bedroom: { en: "bedroom", ar: "غرفة النوم", category: "Bedroom" },
  kitchen: { en: "kitchen", ar: "المطبخ", category: "Kitchen" },
  bathroom: { en: "washroom", ar: "الحمام", category: "Washroom" },
  view: { en: "exterior", ar: "الواجهة والمبنى", category: "Exterior" },
};

/** Replaceable stand-ins, all interiors in the same warm style as the site. Never exteriors of other buildings. */
function placeholderPool(category: string | undefined, branchSlug: string | undefined): PlaceholderSource[] {
  const type = /^[1-5]/.exec(category ?? "")?.[0];
  const living: PlaceholderSource[] = type ? [{ url: `/images/flats/flat-${type}bhk-luxury.jpg`, kind: "living" }] : [];
  return [
    ...living,
    { url: "/images/amenities-bedroom-bg.jpg", kind: "bedroom" },
    { url: "/images/amenity-kitchen-luxury.jpg", kind: "kitchen" },
    { url: "/images/amenity-bathroom-luxury.jpg", kind: "bathroom" },
    branchSlug === "barkas-salala"
      ? { url: "/images/branch-barkas-salala.jpg", kind: "view" }
      : { url: "/images/branch-moghal-pura.jpg", kind: "view" },
  ];
}

/**
 * Photos for the flat page: the flat's own photos first and untouched, then (only while it has fewer than
 * `minimum`) stand-in interiors, each flagged `placeholder`. Once the client uploads
 * enough real photos in Admin → Inventory the stand-ins disappear on their own.
 */
export function padGalleryWithPlaceholders(
  images: Array<{ url?: string; alt?: string; category?: string }> | undefined,
  title: string,
  options: { category?: string; branchSlug?: string; isAr?: boolean; minimum?: number } = {}
): GalleryPhoto[] {
  const { category, branchSlug, isAr = false, minimum = GALLERY_MIN_PHOTOS } = options;
  const real = (images ?? []).filter((img) => Boolean(img.url));
  const total = Math.max(real.length, minimum);
  const photos: GalleryPhoto[] = real.map((img, i) => {
    const url = img.url as string;
    const inferred = inferCategoryFromPhotoUrl(url);
    const photoCategory = inferred ?? normalizeGalleryCategory(img.category);
    return {
      url,
      alt: isAr ? `${title} — صورة ${i + 1} من ${total}` : `${title} — photo ${i + 1} of ${total}`,
      ...(photoCategory ? { category: photoCategory } : {}),
    };
  });

  if (photos.length >= minimum) return photos;

  const used = new Set(photos.map((p) => p.url));
  for (const source of placeholderPool(category, branchSlug)) {
    if (photos.length >= minimum) break;
    if (used.has(source.url)) continue;
    used.add(source.url);
    const label = KIND_LABEL[source.kind];
    photos.push({
      url: source.url,
      alt: isAr ? `${title} — ${label.ar}` : `${title} — ${label.en}`,
      category: label.category,
      placeholder: true,
    });
  }
  return photos;
}
