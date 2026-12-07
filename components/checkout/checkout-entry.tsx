import Script from "next/script";
import { connection } from "next/server";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { isRazorpayConfigured } from "@/lib/razorpay/client";
import type { Locale } from "@/lib/i18n";

export async function CheckoutEntry({ locale = "en" }: { locale?: Locale }) {
  await connection();
  const paymentGatewayConfigured = isRazorpayConfigured();

  return (
    <>
      {paymentGatewayConfigured && (
        <Script
          id="razorpay-checkout"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      )}
      <CheckoutView locale={locale} paymentGatewayConfigured={paymentGatewayConfigured} />
    </>
  );
}
