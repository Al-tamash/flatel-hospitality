import assert from "node:assert/strict";
import { test } from "node:test";
import { hasValidBookingAccess, signBookingAccess } from "../../lib/booking/access-token";
import { validateBookingDates } from "../../lib/booking/dates";

test("an access cookie works only for its reservation and expires", () => {
  const secret = "local-fixture-booking-secret";
  const token = signBookingAccess(secret, "FLT-TEST", 2000);
  assert.equal(hasValidBookingAccess(secret, "FLT-TEST", token, 1999), true);
  assert.equal(hasValidBookingAccess(secret, "FLT-OTHER", token, 1999), false);
  assert.equal(hasValidBookingAccess(secret, "FLT-TEST", token, 2000), false);
  assert.equal(hasValidBookingAccess(secret, "FLT-TEST", "invalid", 1999), false);
});

test("stay dates use the Hyderabad calendar and reject date rollover", () => {
  const now = new Date("2027-01-01T19:00:00Z");
  assert.throws(() => validateBookingDates("2027-01-01", "2027-01-03", now), /past/);
  assert.throws(() => validateBookingDates("2027-02-30", "2027-03-02", now), /valid/);
  assert.throws(() => validateBookingDates("2027-01-03", "2027-01-03", now), /after/);
  assert.equal(validateBookingDates("2027-01-02", "2027-01-05", now).nights, 3);
});
