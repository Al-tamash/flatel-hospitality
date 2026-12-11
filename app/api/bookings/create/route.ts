import { grantBookingAccess } from "@/lib/booking/access";
import { NextRequest, NextResponse } from "next/server";
import { BookingService, CreateBookingData } from "@/lib/booking-service";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay/client";

export async function POST(req: NextRequest) {
  try {
    const body: CreateBookingData = await req.json();

    // 1. Basic body presence check
    if (!body.unitId || !body.checkInDate || !body.checkOutDate || !body.guest) {
      return NextResponse.json(
        { success: false, error: "Missing required booking fields." },
        { status: 400 }
      );
    }

    if (!body.guest.fullName || !body.guest.email || !body.guest.phone) {
      return NextResponse.json(
        { success: false, error: "Guest full name, email, and phone number are required." },
        { status: 400 }
      );
    }

    // 2. Server-side validation & booking intent creation
    const { booking, advancePayablePaise } = await BookingService.createBookingIntent(body);

    // 3. When Razorpay is not configured yet, keep the booking as a pending request for WhatsApp confirmation.
    if (!isRazorpayConfigured()) {
      return grantBookingAccess(NextResponse.json({
        success: true,
        mode: "request",
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        pricing: booking.pricing,
        advancePayable: booking.pricing.advancePayable,
        currency: "INR",
        redirectUrl: `/booking-confirmation/${booking.bookingCode}`,
      }), booking.bookingCode);
    }

    // 4. Create a real order in the configured Razorpay account; never mint test-shaped orders.
    const keyId = process.env.RAZORPAY_KEY_ID || "";
    let orderId: string;
    try {
      const razorpay = getRazorpayClient();
      const razorpayOrder = await razorpay.orders.create({
        amount: advancePayablePaise,
        currency: "INR",
        receipt: booking.bookingCode,
        notes: {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          property: booking.unitId,
          nights: booking.totalNights.toString(),
        },
      });
      orderId = razorpayOrder.id;
      await BookingService.recordPaymentOrder(booking.id, orderId, advancePayablePaise);
    } catch {
      await BookingService.markPaymentFailed(
        booking.id,
        "Payment order could not be created; no payment was attempted."
      );
      console.error("Razorpay order creation failed.");
      return NextResponse.json(
        { success: false, error: "Secure payment is temporarily unavailable. No payment was taken." },
        { status: 502 }
      );
    }

    return grantBookingAccess(NextResponse.json({
      success: true,
      mode: "razorpay",
      bookingId: booking.id,
      bookingCode: booking.bookingCode,
      pricing: booking.pricing,
      orderId,
      advancePayable: booking.pricing.advancePayable,
      currency: "INR",
      keyId,
    }), booking.bookingCode);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to initiate reservation.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    );
  }
}
