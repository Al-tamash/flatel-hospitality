import assert from "node:assert/strict";
import { buildResidenceLinks } from "../../lib/booking/residence-links";

// 1. Default English links without preselected search dates
const basic = buildResidenceLinks({ slug: "3bhk-salala" });
assert.equal(basic.viewDetailsHref, "/properties/3bhk-salala");
assert.equal(basic.bookNowHref, "/checkout?property=3bhk-salala");

// 2. Preserves searched dates, guest counts, and Arabic prefix
const withSearch = buildResidenceLinks({
  localePrefix: "/ar",
  slug: "2bhk",
  checkIn: "2026-12-10",
  checkOut: "2026-12-12",
  adults: 3,
  kids: 1,
});
assert.equal(
  withSearch.viewDetailsHref,
  "/ar/properties/2bhk?checkIn=2026-12-10&checkOut=2026-12-12&adults=3&kids=1"
);
assert.equal(
  withSearch.bookNowHref,
  "/ar/checkout?property=2bhk&checkIn=2026-12-10&checkOut=2026-12-12&adults=3&kids=1"
);

// 3. Partial dates do not leak half-dates into checkout URL
const partialDate = buildResidenceLinks({
  slug: "1bhk",
  checkIn: "2026-12-10",
  adults: 2,
});
assert.equal(partialDate.bookNowHref, "/checkout?property=1bhk&adults=2");

console.log("Residence links tests passed");
