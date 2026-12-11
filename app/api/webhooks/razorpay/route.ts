import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { BookingService } from "@/lib/booking-service";
import { MembershipService } from "@/lib/membership/membership-service";

/**
 * Razorpay Webhook Handler
 * Idempotently processes payment captured / failed events and dispatches notifications
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret || !signature || !/^[a-f0-9]{64}$/i.test(signature)) {
      return NextResponse.json({ success: false, error: "Webhook signature verification is unavailable." }, { status: 401 });
    }
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest();
    const receivedSignature = Buffer.from(signature, "hex");
    if (!crypto.timingSafeEqual(expectedSignature, receivedSignature)) {
      return NextResponse.json({ success: false, error: "Invalid webhook signature." }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    // A declined attempt may be followed by a captured retry on the same order.
    if (event !== "payment.captured" && event !== "order.paid") {
      return NextResponse.json({ received: true, event });
    }
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;

    const bookingId =
      paymentEntity?.notes?.bookingId || orderEntity?.notes?.bookingId;
    const paymentId = paymentEntity?.id;
    const orderId = paymentEntity?.order_id || orderEntity?.id;

    const groupCode = paymentEntity?.notes?.groupCode || orderEntity?.notes?.groupCode;
    const membershipId = paymentEntity?.notes?.membershipId || orderEntity?.notes?.membershipId;
    if (!bookingId && !groupCode && !membershipId) return NextResponse.json({ received: true, event });
    // order.paid can omit the payment entity. Its companion payment.captured event settles it.
    if (event === "order.paid" && !paymentId) return NextResponse.json({ received: true, event });
    if (!paymentId || !orderId) {
      return NextResponse.json({ success: false, error: "Captured payment reference is missing." }, { status: 400 });
    }

    if (groupCode && !bookingId) {
      await BookingService.confirmGroupPayment({ groupCode, orderId, paymentId }, true);
    } else if (membershipId && !bookingId) {
      await MembershipService.activate({ membershipId, orderId, paymentId, paidAmountPaise: paymentEntity?.amount }, true);
    } else {
      await BookingService.confirmPayment({ bookingId, orderId, paymentId }, true);
    }

    return NextResponse.json({ received: true, event });
  } catch (error: unknown) {
    console.error("Webhook processing error:", error);
    const message = error instanceof Error ? error.message : "Webhook processing failed.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
