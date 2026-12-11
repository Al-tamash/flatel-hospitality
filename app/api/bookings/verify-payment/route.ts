import { NextRequest, NextResponse } from "next/server";
import { BookingService } from "@/lib/booking-service";
import { canAccessBooking } from "@/lib/booking/access";

export async function POST(req: NextRequest) {
  try {
    const { bookingId, groupCode, orderId, paymentId, signature, paymentFailed } = await req.json();
    if (paymentFailed === true) {
      return NextResponse.json({ success: false, error: "Payment was not completed." }, { status: 400 });
    }
    const reference = groupCode || bookingId;
    if ([reference, orderId, paymentId, signature].some((value) => typeof value !== "string" || !value)) {
      return NextResponse.json({ success: false, error: "Payment reference is incomplete." }, { status: 400 });
    }

    const ownerBooking = await BookingService.getBooking(reference);
    if (!ownerBooking || (groupCode && ownerBooking.groupCode !== groupCode) || !(await canAccessBooking(req, ownerBooking))) {
      return NextResponse.json({ success: false, error: "Booking not found." }, { status: 404 });
    }

    const details = { orderId, paymentId, signature };
    const group = groupCode ? await BookingService.confirmGroupPayment({ groupCode, ...details }) : null;
    const booking = group?.[0] ?? await BookingService.confirmPayment({ bookingId: ownerBooking.id, ...details });
    const bookingCode = groupCode || booking.bookingCode;
    return NextResponse.json({
      success: true,
      bookingCode,
      bookingId: booking.id,
      paymentStatus: booking.paymentStatus,
      bookingStatus: booking.bookingStatus,
      flats: group?.length,
      redirectUrl: `/booking-confirmation/${bookingCode}`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Payment verification failed.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
