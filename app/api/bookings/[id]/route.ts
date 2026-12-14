import { canAccessBooking, isConfirmedPaidBooking } from "@/lib/booking/access";
import { NextRequest, NextResponse } from "next/server";
import { BookingService } from "@/lib/booking-service";
import { isRazorpayConfigured } from "@/lib/razorpay/client";
import { InventoryService } from "@/lib/inventory-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const booking = await BookingService.getBooking(id);

    if (!booking || !(await canAccessBooking(req, booking))) {
      return NextResponse.json(
        { success: false, error: "Booking not found." },
        { status: 404 }
      );
    }

    const isConfirmedPaid = isConfirmedPaidBooking(booking);
    const isPendingRequestFallback =
      !isRazorpayConfigured() &&
      booking.bookingStatus === "pending" &&
      booking.paymentStatus === "pending";

    if (!isConfirmedPaid && !isPendingRequestFallback) {
      return NextResponse.json(
        { success: false, error: "This reservation has not been confirmed." },
        { status: 409 }
      );
    }

    // Multi-flat booking: return every flat so the confirmation can show them together
    const group = booking.groupCode ? await BookingService.getBookingsByGroup(booking.groupCode) : [];
    const room = await InventoryService.getUnitBySlug(booking.unitId);
    const branches = await InventoryService.getAllBranches();
    const branch = branches.find((item) => item.slug === room?.branchSlug);

    return NextResponse.json({
      success: true,
      booking,
      room,
      branch,
      group: group.length > 1 ? group : undefined,
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to retrieve booking.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
