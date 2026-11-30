/**
 * Shared Flatel map styling: gold-on-black tiles, flag pins and place markers.
 * Used by the homepage branch map and the flat page "What's nearby" map.
 */
import type { PlaceCategory } from "@/lib/map/places";

const ESRI_ATTRIBUTION =
  'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener noreferrer">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors';

// Esri World Dark Gray Canvas (free, no API key). The `.flatel-gold-tiles` CSS
// filter in app/globals.css turns its grey roads gold on a near-black ground.
export const GOLD_TILE_LAYER = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  options: {
    attribution: ESRI_ATTRIBUTION,
    maxZoom: 18,
    maxNativeZoom: 16,
    className: "flatel-gold-tiles" as const,
  },
};

// Matching place/road labels, tinted warm white so they stay readable over gold roads.
export const GOLD_LABEL_LAYER = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
  options: {
    maxZoom: 18,
    maxNativeZoom: 16,
    className: "flatel-gold-labels" as const,
    pane: "overlayPane" as const,
  },
};

export const FLAG_PIN_SIZE: [number, number] = [40, 48];
export const FLAG_PIN_ANCHOR: [number, number] = [10, 44];

/** Black Flatel flag with the gold Flatel monogram logo, gold border and gold pole. Active flags glow gold. */
export function buildFlagPinHtml({ active, id }: { active: boolean; id: string }): string {
  const glow = active
    ? "filter: drop-shadow(0 0 8px color-mix(in srgb, var(--gold) 85%, transparent)) drop-shadow(0 4px 10px rgba(0,0,0,0.85)); transform: scale(1.15); transform-origin: 10px 46px;"
    : "filter: drop-shadow(0 4px 10px rgba(0,0,0,0.85));";
  return `
    <div style="position:relative;width:42px;height:50px;${glow}" data-flag="${id}" aria-hidden="true">
      <svg width="42" height="50" viewBox="0 0 42 50" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;">
        <circle cx="10" cy="6" r="3.2" fill="var(--gold)"/>
        <line x1="10" y1="6" x2="10" y2="46" stroke="var(--gold)" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="10" cy="47" rx="5" ry="2.2" fill="rgba(0,0,0,0.7)"/>
        <circle cx="10" cy="46" r="2" fill="var(--gold)"/>
        <path d="M11 8H39L33 18.5L39 29H11V8Z" fill="var(--canvas)" stroke="var(--gold)" stroke-width="1.3" stroke-linejoin="round"/>
      </svg>
      <img src="/images/flatel-monogram-clean.png" alt="" style="position:absolute;left:13.5px;top:10px;width:17px;height:17px;object-fit:contain;pointer-events:none;" />
    </div>
  `;
}

const PLACE_GLYPHS: Record<PlaceCategory, string> = {
  // Medical cross
  hospital: '<path d="M9.5 5h3v4.5H17v3h-4.5V17h-3v-4.5H5v-3h4.5z" fill="var(--gold)"/>',
  // Dome with minarets
  heritage:
    '<path d="M11 4.5c-2.6 1.6-4 3.6-4 6h8c0-2.4-1.4-4.4-4-6z M6 11.5h10V17H6z M4 8h1.4v9H4z M16.6 8H18v9h-1.4z" fill="var(--gold)"/>',
  // Transit pin / compass diamond
  transit:
    '<path d="M11 4.5L16.5 11 11 17.5 5.5 11 11 4.5z M11 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" fill="var(--gold)"/>',
};

/** Small dark marker with a gold ring and a category glyph. */
export function buildPlaceMarkerHtml(category: PlaceCategory): string {
  return `
    <svg width="22" height="22" viewBox="0 0 22 22" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 6px rgba(0,0,0,0.8));" aria-hidden="true">
      <circle cx="11" cy="11" r="10" fill="var(--surface)" stroke="var(--gold)" stroke-width="1.2"/>
      ${PLACE_GLYPHS[category]}
    </svg>
  `;
}
