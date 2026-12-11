import { NextRequest, NextResponse } from "next/server";
import { BookingService } from "@/lib/booking-service";
import { getVerifiedGuestIdentity, verifyAdminRequest } from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const requestedEmail = searchParams.get("email") || undefined;
    const requestedPhone = searchParams.get("phone") || undefined;
    const isAdminLookup = Boolean(requestedEmail || requestedPhone) && (await verifyAdminRequest(req)).authorized;
    const identity = isAdminLookup
      ? { email: requestedEmail, phone: requestedPhone }
      : await getVerifiedGuestIdentity();

    if (!identity.email && !identity.phone) {
      return NextResponse.json({ success: false, error: "Sign in with a verified contact to view reservations." }, { status: 401 });
    }

    const bookings = await BookingService.getBookingsByGuest(identity);
    return NextResponse.json({ success: true, bookings, count: bookings.length }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to retrieve guest reservations." }, { status: 500 });
  }
}
