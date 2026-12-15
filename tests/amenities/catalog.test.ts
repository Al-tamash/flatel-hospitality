import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  MASTER_AMENITY_CATALOG,
  buildAmenitiesPayload,
  findCatalogAmenity,
} from "../../lib/amenities-catalog";

test("master amenities catalog covers all 31 items with Arabic translations", () => {
  assert.ok(MASTER_AMENITY_CATALOG.length >= 31);
  for (const item of MASTER_AMENITY_CATALOG) {
    assert.ok(item.id && item.name && item.nameAr, item.id);
  }
});

test("legacy and custom amenity names resolve and serialize cleanly", () => {
  assert.equal(findCatalogAmenity("High-Speed Fiber Wi-Fi")?.id, "wifi");
  assert.equal(findCatalogAmenity("Hot Water Geyser")?.id, "geyser");
  assert.equal(findCatalogAmenity("Passenger Elevator Lift")?.id, "elevator");

  const payload = buildAmenitiesPayload(["High-Speed Wi-Fi", "Private Terrace", "high-speed wi-fi"]);
  assert.equal(payload.length, 2);
  assert.equal(payload[0].iconName, "Wifi");
  assert.equal(payload[1].name, "Private Terrace");
});

test("AmenitiesShowcase strictly renders unit amenities when provided", () => {
  const showcaseSource = readFileSync("components/shared/amenities-showcase.tsx", "utf8");
  assert.match(showcaseSource, /if \(roomAmenities !== undefined\)/);
  assert.match(showcaseSource, /return merged;\s*\}/);
});
