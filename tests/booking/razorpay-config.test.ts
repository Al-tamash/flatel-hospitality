import assert from "node:assert/strict";
import { isRazorpayConfigured } from "../../lib/razorpay/client";

console.log("Running Razorpay Config Tests...");

const originalEnv = { ...process.env };

function withEnv(
  vars: Record<string, string | undefined>,
  fn: () => void
) {
  try {
    for (const [k, v] of Object.entries(vars)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    fn();
  } finally {
    process.env = { ...originalEnv };
  }
}

// 1. Missing credentials -> false
withEnv(
  { NODE_ENV: "production", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "", ALLOW_RAZORPAY_TEST_MODE: undefined },
  () => {
    assert.equal(isRazorpayConfigured(), false, "Missing credentials should disable Razorpay");
  }
);

// 2. Test keys in production -> ALWAYS false (even if ALLOW_RAZORPAY_TEST_MODE is set)
withEnv(
  { NODE_ENV: "production", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "rzp_test_123", RAZORPAY_KEY_SECRET: "sec", ALLOW_RAZORPAY_TEST_MODE: "true" },
  () => {
    assert.equal(isRazorpayConfigured(), false, "Test keys must never activate Razorpay in production");
  }
);

// 3. Test keys in development without explicit ALLOW_RAZORPAY_TEST_MODE=true -> false (uses Request Booking)
withEnv(
  { NODE_ENV: "development", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "rzp_test_123", RAZORPAY_KEY_SECRET: "sec", ALLOW_RAZORPAY_TEST_MODE: undefined },
  () => {
    assert.equal(isRazorpayConfigured(), false, "Test keys in dev stay in Request Booking mode by default");
  }
);

// 4. Test keys in development WITH ALLOW_RAZORPAY_TEST_MODE=true -> true
withEnv(
  { NODE_ENV: "development", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "rzp_test_123", RAZORPAY_KEY_SECRET: "sec", ALLOW_RAZORPAY_TEST_MODE: "true" },
  () => {
    assert.equal(isRazorpayConfigured(), true, "Explicit dev test flag enables Razorpay test mode");
  }
);

// 5. Live keys in production -> true
withEnv(
  { NODE_ENV: "production", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "rzp_live_123", RAZORPAY_KEY_SECRET: "sec", ALLOW_RAZORPAY_TEST_MODE: undefined },
  () => {
    assert.equal(isRazorpayConfigured(), true, "Live keys in production enable Razorpay");
  }
);

// 6. Live keys in non-production / preview -> false
withEnv(
  { NODE_ENV: "development", VERCEL_ENV: undefined, RAZORPAY_KEY_ID: "rzp_live_123", RAZORPAY_KEY_SECRET: "sec" },
  () => {
    assert.equal(isRazorpayConfigured(), false, "Live keys must never run in development");
  }
);
withEnv(
  { NODE_ENV: "production", VERCEL_ENV: "preview", RAZORPAY_KEY_ID: "rzp_live_123", RAZORPAY_KEY_SECRET: "sec" },
  () => {
    assert.equal(isRazorpayConfigured(), false, "Live keys must never run in preview");
  }
);

console.log("Razorpay config tests passed.");
