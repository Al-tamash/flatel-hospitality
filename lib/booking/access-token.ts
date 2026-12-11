import { createHmac, timingSafeEqual } from "node:crypto";

export const BOOKING_ACCESS_SECONDS = 60 * 60 * 24 * 7;

export function signBookingAccess(secret: string, scope: string, expiresAt: number): string {
  const signature = createHmac("sha256", secret)
    .update(JSON.stringify(["flatel-booking-access", scope, expiresAt]))
    .digest("hex");
  return `${expiresAt}.${signature}`;
}

export function hasValidBookingAccess(secret: string, scope: string, token: string, now: number): boolean {
  const [expiry, signature] = token.split(".");
  if (!/^\d+\.[a-f0-9]{64}$/.test(token)) return false;
  const expiresAt = Number(expiry);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) return false;
  const expected = signBookingAccess(secret, scope, expiresAt).split(".")[1];
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"));
}
