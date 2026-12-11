import { createHmac, timingSafeEqual } from "node:crypto";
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

export function verifyRazorpayCheckoutSignature(orderId: string, paymentId: string, signature?: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !signature || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export async function requireCapturedRazorpayPayment(orderId: string, paymentId: string, amountPaise: number): Promise<void> {
  const payment = await getRazorpayClient().payments.fetch(paymentId);
  if (payment.id !== paymentId || payment.order_id !== orderId || payment.status !== "captured" ||
      payment.currency !== "INR" || Number(payment.amount) !== amountPaise) {
    throw new Error("The gateway has not confirmed capture of the expected payment.");
  }
}
