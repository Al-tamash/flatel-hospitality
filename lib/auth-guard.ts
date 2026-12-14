import { NextRequest } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_EMAIL = "reservation@flatel.in";
export const ADMIN_COOKIE_NAME = "flatel_admin_token";

function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET_KEY;
  return secret && secret.length >= 32 ? secret : null;
}

/**
 * Generates an HMAC-SHA256 signed admin session token.
 * Valid for 7 days.
 */
export function signAdminToken(): string {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error("Admin session signing is unavailable. Configure ADMIN_SECRET_KEY with at least 32 characters.");
  }
  const timestamp = Date.now().toString();
  const data = `${ADMIN_EMAIL}:${timestamp}`;
  const signature = crypto.createHmac("sha256", secret).update(data).digest("hex");
  return `${timestamp}.${signature}`;
}

/**
 * Validates an admin session token signature and expiration.
 */
export function verifyAdminToken(token: string): boolean {
  try {
    if (!token || !token.includes(".")) return false;
    const [timestampStr, signature] = token.split(".");
    const timestamp = parseInt(timestampStr, 10);
    if (isNaN(timestamp) || timestamp > Date.now()) return false;

    // Check expiration (7 days TTL)
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - timestamp > sevenDaysMs) return false;

    const secret = getAdminSecret();
    if (!secret || !/^[a-f0-9]{64}$/i.test(signature)) return false;
    const expectedData = `${ADMIN_EMAIL}:${timestampStr}`;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(expectedData)
      .digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expectedSignature, "hex")
    );
  } catch {
    return false;
  }
}

export interface AdminAuthResult {
  authorized: boolean;
  email?: string;
  error?: string;
  status?: number;
}

function timingSafeSecretMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const providedHash = crypto.createHash("sha256").update(provided).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(providedHash, expectedHash);
}

/**
 * Verifies that an incoming NextRequest has verified administrative privileges.
 * Supports:
 * 1. Admin session cookie (`flatel_admin_token`)
 * 2. Supabase Auth Session cookie with owner email (`reservation@flatel.in`)
 * 3. Secret Bearer token or `x-admin-key` header matching ADMIN_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY
 */
export async function verifyAdminRequest(req: NextRequest): Promise<AdminAuthResult> {
  const secret = getAdminSecret();

  // 1. Check Header (API Token / Secret Key)
  const authHeader = req.headers.get("authorization") || "";
  const adminKeyHeader = req.headers.get("x-admin-key") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (
    secret &&
    ((token && timingSafeSecretMatch(token, secret)) ||
      (adminKeyHeader && timingSafeSecretMatch(adminKeyHeader, secret)))
  ) {
    return { authorized: true, email: ADMIN_EMAIL };
  }

  // 2. Check signed Admin Session Cookie
  try {
    const cookieStore = await cookies();
    const adminCookie = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (adminCookie && verifyAdminToken(adminCookie)) {
      return { authorized: true, email: ADMIN_EMAIL };
    }
  } catch {
    // Cookie read failed, continue to Supabase check
  }

  // 3. Check Live Supabase Auth Session
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (!error && user && user.email) {
      if (user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        return { authorized: true, email: user.email };
      }
    }
  } catch {
    // Supabase auth check failed
  }

  return {
    authorized: false,
    error: "Unauthorized: Administrative privileges required.",
    status: 401,
  };
}

export interface GuestIdentity {
  email?: string;
  phone?: string;
}

export function normalizeGuestPhone(phone?: string): string {
  const digits = phone?.replace(/[^0-9]/g, "") || "";
  return digits.length === 10 ? `91${digits}` : digits;
}

export function matchesGuestIdentity(identity: GuestIdentity, contact: GuestIdentity): boolean {
  const email = identity.email?.trim().toLowerCase();
  const phone = normalizeGuestPhone(identity.phone);
  return Boolean(
    (email && email === contact.email?.trim().toLowerCase()) ||
    (phone && phone === normalizeGuestPhone(contact.phone))
  );
}

export async function getVerifiedGuestIdentity(): Promise<GuestIdentity> {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return {};
    return {
      email: user.email_confirmed_at ? user.email : undefined,
      phone: user.phone_confirmed_at ? user.phone : undefined,
    };
  } catch {
    return {};
  }
}
