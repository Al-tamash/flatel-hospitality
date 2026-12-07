import assert from "node:assert/strict";
import {
  getFirstErrorStep,
  validateCheckoutStep1,
  validateCheckoutStep2,
  validateCheckoutStep3,
} from "../../lib/checkout/steps";

console.log("Running Checkout Steps Tests...");

// Step 1: dates, availability, capacity
const invalidDates = validateCheckoutStep1(
  {
    areDatesValid: false,
    availabilityStatus: "idle",
    isOverCapacity: false,
    adultsCount: 2,
    kidsCount: 0,
    hasRoom: true,
  },
  "en"
);
assert.ok(invalidDates.dates, "Invalid dates should return dates error");

const bookedDates = validateCheckoutStep1(
  {
    areDatesValid: true,
    availabilityStatus: "booked",
    isOverCapacity: false,
    adultsCount: 2,
    kidsCount: 0,
    hasRoom: true,
  },
  "en"
);
assert.ok(bookedDates.dates, "Booked dates should return dates error");

const overCap = validateCheckoutStep1(
  {
    areDatesValid: true,
    availabilityStatus: "available",
    isOverCapacity: true,
    adultsCount: 6,
    kidsCount: 0,
    hasRoom: true,
  },
  "ar"
);
assert.ok(overCap.booking, "Over capacity should return booking error");

assert.deepEqual(
  validateCheckoutStep1(
    {
      areDatesValid: true,
      availabilityStatus: "available",
      isOverCapacity: false,
      adultsCount: 2,
      kidsCount: 0,
      hasRoom: true,
    },
    "en"
  ),
  {}
);

// Step 2: guest contact details
const invalidGuest = validateCheckoutStep2(
  { fullName: "Al", email: "bad-email", phone: "123" },
  "en"
);
assert.ok(invalidGuest.fullName && invalidGuest.email && invalidGuest.phone);

assert.deepEqual(
  validateCheckoutStep2(
    { fullName: "Amina Khan", email: "amina@example.com", phone: "+91 98765 43210" },
    "ar"
  ),
  {}
);

// Step 3: terms
assert.ok(validateCheckoutStep3({ agreeTerms: false }, "en").terms);
assert.deepEqual(validateCheckoutStep3({ agreeTerms: true }, "ar"), {});

// Error step routing (picks earliest step with an error)
assert.equal(getFirstErrorStep({ terms: "Required", dates: "Invalid" }), 1);
assert.equal(getFirstErrorStep({ terms: "Required", email: "Invalid" }), 2);
assert.equal(getFirstErrorStep({ terms: "Required" }), 3);
assert.equal(getFirstErrorStep({}), null);

console.log("Checkout steps tests passed.");
