import Razorpay from "razorpay";

/**
 * Razorpay Server SDK Initialization
 * Server-side helper for order generation and HMAC SHA256 payment signature verification.
 */

let razorpayInstance: Razorpay | null = null;

export function getRazorpayClient(): Razorpay {
  if (razorpayInstance) {
    return razorpayInstance;
  }

  const keyId = process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret";

  razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  return razorpayInstance;
}

/**
 * Returns why payments cannot run in this environment, or null when they can.
 * - Production only accepts live keys (`rzp_live_...`); test keys are blocked so dummy payments can never confirm real bookings.
 * - Non-production/preview never accepts live keys, and only runs test keys (`rzp_test_...`) when `ALLOW_RAZORPAY_TEST_MODE=true`.
 */
export function getPaymentConfigError(): string | null {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!keySecret) {
    return "Online payment is not configured for this environment.";
  }

  const isNonProduction =
    process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

  if (isNonProduction) {
    if (keyId.startsWith("rzp_test_") && process.env.ALLOW_RAZORPAY_TEST_MODE === "true") {
      return null;
    }
    return "Online test payment is disabled; using booking request mode.";
  }

  if (!keyId.startsWith("rzp_live_")) {
    return "Live payment gateway is not configured yet.";
  }

  return null;
}

/** True when valid Razorpay credentials are configured for the active environment. */
export function isRazorpayConfigured(): boolean {
  return getPaymentConfigError() === null;
}
