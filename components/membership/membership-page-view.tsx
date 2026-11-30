import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { Starlight } from "@/components/effects/starlight";
import { MembershipCard } from "@/components/membership/membership-card";
import { MembershipPlans } from "@/components/membership/membership-plans";
import { WHATSAPP_CONFIG } from "@/lib/constants";
import { getCardContent, getMembershipContent } from "@/lib/membership/membership-content";

/** The Flatel O Signature Membership showcase: both cards, join form, steps and FAQ. */
export function MembershipPageView({ locale }: { locale: "en" | "ar" }) {
  const content = getMembershipContent(locale);
  const joinUrl = WHATSAPP_CONFIG.getUrl(content.whatsappMessage);
  const propertiesHref = locale === "ar" ? "/ar/properties" : "/properties";

  return (
    <div className="bg-[#1B060D] text-[#FAF0E2]">
      {/* Hero — Royal Maroon & Cream/Gold palette scoped exclusively to Membership */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#2B0915] via-[#1E060F] to-[#1B060D] border-b border-[#E5C178]/25">
        <Starlight seed={77} density={120} />
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[960px] max-w-full h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(148,27,63,0.34)_0%,rgba(229,193,120,0.12)_42%,transparent_72%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 container-page py-14 sm:py-20 grid gap-12 lg:grid-cols-2 lg:gap-16 items-center animate-membership-zoom">
          <div className="space-y-6 text-center lg:text-start">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E5C178]/50 bg-[#3B0D1D]/70 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5DEC0]">
              <Crown className="w-3.5 h-3.5 text-gold" />
              {content.eyebrow}
            </span>
            <h1 className="font-heading text-[#FAF0E2] heading-hero">
              {content.headlineLead} <span className="italic text-gold">{content.headlineAccent}</span>
            </h1>
            <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-[#EBD7C0] leading-relaxed">
              {content.intro}
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <a
                href="#plans"
                className="inline-flex items-center gap-2 px-6 min-h-[48px] rounded-xl bg-gradient-to-r from-[#F5E0C3] via-gold to-gold-deep text-[#1B060D] font-bold text-sm shadow-md shadow-gold/25 hover:brightness-105 transition"
              >
                {content.cta}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center gap-5 lg:items-end">
            <MembershipCard content={getCardContent(content, "platinum")} className="max-w-[380px]" sheenDelaySeconds={0} />
            <MembershipCard content={getCardContent(content, "golden")} className="max-w-[380px] lg:-me-6" sheenDelaySeconds={4.5} />
          </div>
        </div>
      </section>

      <MembershipPlans content={content} locale={locale} whatsappUrl={joinUrl} propertiesHref={propertiesHref} />

      {/* How it works */}
      <section className="w-full bg-[#1B060D] py-16 sm:py-20 border-t border-[#E5C178]/15" aria-labelledby="membership-how">
        <div className="container-page">
          <h2 id="membership-how" className="font-heading text-[#FAF0E2] text-center mb-10 heading-section">
            {content.howHeading}
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {content.steps.map((step, index) => (
              <li
                key={step.title}
                className="border-t border-[#E5C178]/30 pt-6 space-y-2"
              >
                <span className="font-mono text-sm font-bold text-gold">0{index + 1}</span>
                <h3 className="font-heading text-xl text-[#FAF0E2] font-semibold">{step.title}</h3>
                <p className="text-sm text-[#EBD7C0]/90 leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full bg-[#260812] py-16 sm:py-20 border-t border-[#E5C178]/15" aria-labelledby="membership-faq">
        <div className="container-page">
          <div>
          <h2 id="membership-faq" className="font-heading text-[#FAF0E2] text-center mb-8 heading-section">
            {content.faqHeading}
          </h2>
          <div className="divide-y divide-[#E5C178]/20 border-y border-[#E5C178]/30">
            {content.faqs.map((faq) => (
              <details key={faq.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[#FAF0E2] font-semibold">
                  {faq.q}
                  <span aria-hidden="true" className="text-gold transition-transform group-open:rotate-45 text-xl leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm text-[#EBD7C0]/90 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-[#DFC4A6]">{content.terms}</p>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="w-full bg-[#1B060D] py-14 text-center border-t border-[#E5C178]/20">
        <div className="mx-auto max-w-xl px-4 space-y-4">
          <a
            href="#plans"
            className="inline-flex items-center gap-2 px-7 min-h-[48px] rounded-xl bg-gradient-to-r from-[#F5E0C3] via-gold to-gold-deep text-[#1B060D] font-bold text-sm shadow-md shadow-gold/25 hover:brightness-105 transition"
          >
            {content.cta}
          </a>
          <div>
            <Link href={propertiesHref} className="text-sm text-[#F5DEC0] hover:text-gold hover:underline">
              {locale === "ar" ? "تصفح الشقق" : "Browse the Flatels"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
