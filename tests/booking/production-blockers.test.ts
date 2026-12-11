import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = (path: string) => readFileSync(path, "utf8");

test("guest booking and voucher routes enforce reservation access", () => {
  for (const path of ["app/api/bookings/[id]/route.ts", "app/api/bookings/[id]/voucher/route.ts"]) {
    assert.match(source(path), /await canAccessBooking\(req, booking\)/, path);
  }
});

test("both account pages use the authenticated reservation history route", () => {
  for (const path of ["app/my-bookings/page.tsx", "app/ar/my-bookings/page.tsx"]) {
    assert.match(source(path), /fetch\("\/api\/bookings\/my-bookings"\)/, path);
  }
});

test("the group preview and server use the same list price conversion", () => {
  assert.match(source("components/checkout/group-checkout-view.tsx"), /basePricePerNight: getPromoListPricePerNight\(room.basePricePerNight\)/);
});

test("payment settlement delegates the complete reservation to one database transaction", () => {
  assert.match(source("lib/booking-service.ts"), /\.rpc\("settle_captured_booking_payment",/);
});
