import { NextRequest, NextResponse } from "next/server";
import { BookingService } from "@/lib/booking-service";
import { verifyAdminRequest } from "@/lib/auth-guard";
import type { BookingRecord } from "@/types/booking";

const ALLOWED_BOOKING_STATUSES = ["pending", "confirmed", "checked_in", "completed", "cancelled"] as const;
const ALLOWED_PAYMENT_STATUSES = ["pending", "advance_paid", "fully_paid", "failed", "refunded"] as const;

export async function GET(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const query = searchParams.get("query") || undefined;
    const date = searchParams.get("date") || undefined;
    const rawLimit = searchParams.get("limit");
    const limit = rawLimit ? Number(rawLimit) : undefined;
    if (rawLimit !== null && (!Number.isSafeInteger(limit) || (limit ?? 0) < 1 || (limit ?? 0) > 500)) {
      return NextResponse.json({ success: false, error: "Invalid limit parameter." }, { status: 400 });
    }

    const bookings = await BookingService.listBookings({
      status,
      query,
      date,
      limit,
    });

    return NextResponse.json({
      success: true,
      bookings,
      total: bookings.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load bookings.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body.id !== "string" || !body.id.trim()) {
      return NextResponse.json({ success: false, error: "Missing booking ID." }, { status: 400 });
    }

    const { id, balanceCollected, bookingStatus, paymentStatus } = body;

    if (balanceCollected !== undefined && typeof balanceCollected !== "boolean") {
      return NextResponse.json({ success: false, error: "Invalid balanceCollected flag." }, { status: 400 });
    }
    if (
      bookingStatus !== undefined &&
      (typeof bookingStatus !== "string" ||
        !(ALLOWED_BOOKING_STATUSES as readonly string[]).includes(bookingStatus))
    ) {
      return NextResponse.json({ success: false, error: "Invalid booking status." }, { status: 400 });
    }
    if (
      paymentStatus !== undefined &&
      (typeof paymentStatus !== "string" ||
        !(ALLOWED_PAYMENT_STATUSES as readonly string[]).includes(paymentStatus))
    ) {
      return NextResponse.json({ success: false, error: "Invalid payment status." }, { status: 400 });
    }
    if (balanceCollected === undefined && bookingStatus === undefined && paymentStatus === undefined) {
      return NextResponse.json({ success: false, error: "No valid fields to update." }, { status: 400 });
    }

    const updated = await BookingService.updateBooking(id.trim(), {
      balanceCollected: balanceCollected as boolean | undefined,
      bookingStatus: bookingStatus as BookingRecord["bookingStatus"] | undefined,
      paymentStatus: paymentStatus as BookingRecord["paymentStatus"] | undefined,
    });

    return NextResponse.json({
      success: true,
      booking: updated,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update booking.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
