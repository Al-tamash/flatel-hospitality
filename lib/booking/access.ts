import type { NextRequest, NextResponse } from "next/server";
import { getVerifiedGuestIdentity, matchesGuestIdentity, verifyAdminRequest } from "@/lib/auth-guard";
import { BOOKING_ACCESS_SECONDS, hasValidBookingAccess, signBookingAccess } from "@/lib/booking/access-token";
import type { BookingRecord } from "@/types/booking";

function getBookingSecret() {
  const secret = process.env.BOOKING_ACCESS_SECRET || process.env.ADMIN_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return secret && secret.length >= 32 ? secret : null;
}

function cookieName(scope: string) {
  return `flatel_booking_${scope}`;
}

export function grantBookingAccess(response: NextResponse, scope: string): NextResponse {
  const secret = getBookingSecret();
  if (!secret) return response;

  response.cookies.set(cookieName(scope), signBookingAccess(secret, scope, Date.now() + BOOKING_ACCESS_SECONDS * 1000), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/bookings",
    maxAge: BOOKING_ACCESS_SECONDS,
  });
  return response;
}

export async function canAccessBooking(req: NextRequest, booking: BookingRecord): Promise<boolean> {
  const scope = booking.groupCode || booking.bookingCode;
  const token = req.cookies.get(cookieName(scope))?.value;
  const secret = getBookingSecret();
  if (token && secret && hasValidBookingAccess(secret, scope, token, Date.now())) return true;

  const identity = await getVerifiedGuestIdentity();
  if (matchesGuestIdentity(identity, booking.guest)) return true;

  return (await verifyAdminRequest(req)).authorized;
}

/** True once the advance has been settled and the reservation remains active (confirmed, checked in, or completed). */
export function isConfirmedPaidBooking(booking: Pick<BookingRecord, "bookingStatus" | "paymentStatus">): boolean {
  return (
    (booking.bookingStatus === "confirmed" ||
      booking.bookingStatus === "checked_in" ||
      booking.bookingStatus === "completed") &&
    (booking.paymentStatus === "advance_paid" || booking.paymentStatus === "fully_paid")
  );
}
