"use client";

import * as React from "react";
import { Check, Clock, Gift, Headset, Percent, Plane, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { JoinForm } from "@/components/membership/join-form";
import {
  MEMBERSHIP_TIER_IDS,
  type BenefitIcon,
  type MembershipContent,
  type MembershipTierId,
} from "@/lib/membership/membership-content";

const ICONS: Record<BenefitIcon, LucideIcon> = {
  percent: Percent,
  plane: Plane,
  clock: Clock,
  gift: Gift,
  headset: Headset,
};

interface MembershipPlansProps {
  content: MembershipContent;
  locale: "en" | "ar";
  whatsappUrl: string;
  propertiesHref: string;
}

/** The two cards side by side, then the join form for whichever one is selected. */
export function MembershipPlans({ content, locale, whatsappUrl, propertiesHref }: MembershipPlansProps) {
  const [tier, setTier] = React.useState<MembershipTierId>("golden");

  const choose = (id: MembershipTierId) => {
    setTier(id);
    document.getElementById("join")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section id="plans" className="w-full bg-[#1B060D] py-16 sm:py-20 scroll-mt-24" aria-labelledby="membership-plans">
        <div className="container-page">
          <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
            <h2 id="membership-plans" className="font-heading text-[#FAF0E2] heading-section">
              {content.plansHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#EBD7C0]">{content.plansSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MEMBERSHIP_TIER_IDS.map((id) => {
              const plan = content.tiers[id];
              const isSelected = id === tier;
              const isPlatinum = id === "platinum";
              return (
                <article
                  key={id}
                  className={cn(
                    "flex flex-col rounded-2xl border p-6 sm:p-7 card-lift",
                    isPlatinum
                      ? "bg-[linear-gradient(155deg,#1E121B_0%,#150B11_60%,#1C141D_100%)]"
                      : "bg-[linear-gradient(155deg,#2D0B16_0%,#1E070F_60%,#280A14_100%)]",
                    isSelected
                      ? isPlatinum
                        ? "border-[#D9E0EA] shadow-[0_0_28px_rgba(217,224,234,0.14)]"
                        : "border-gold shadow-[0_0_28px_rgba(229,193,120,0.16)]"
                      : isPlatinum
                        ? "border-[#D9E0EA]/30"
                        : "border-[#E5C178]/30"
                  )}
                >
                  <h3 className={cn("font-heading text-2xl sm:text-3xl font-medium", isPlatinum ? "text-[#F1F5F9]" : "text-[#FAF0E2]")}>
                    {plan.name}
                  </h3>
                  <p className={cn("mt-1 text-sm", isPlatinum ? "text-[#CBD5E1]" : "text-[#EBD7C0]")}>{plan.tagline}</p>

                  <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className={cn("font-mono text-4xl font-bold", isPlatinum ? "text-[#E2E8F0]" : "text-gold")}>
                      {plan.price}
                    </span>
                    <span className="font-mono text-lg text-[#C7B3A3] line-through decoration-[#C7B3A3]/70">
                      {plan.listPrice}
                    </span>
                    <span className="text-xs text-[#DFC4A6]">{plan.priceNote}</span>
                  </div>

                  <ul className="mt-6 space-y-4 flex-1">
                    {plan.benefits.map((benefit) => {
                      const Icon = ICONS[benefit.icon];
                      return (
                        <li key={benefit.title} className="flex gap-3">
                          <span
                            className={cn(
                              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                              isPlatinum
                                ? "border-[#D9E0EA]/45 bg-[#D9E0EA]/12 text-[#E2E8F0]"
                                : "border-[#E5C178]/50 bg-gold/12 text-gold"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className={cn("text-sm font-semibold", isPlatinum ? "text-[#F8FAFC]" : "text-[#FAF0E2]")}>
                              {benefit.title}
                            </p>
                            <p className={cn("mt-0.5 text-sm leading-relaxed", isPlatinum ? "text-[#CBD5E1]/90" : "text-[#EBD7C0]/90")}>
                              {benefit.body}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={() => choose(id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "mt-7 inline-flex w-full items-center justify-center gap-2 min-h-[48px] rounded-xl font-bold text-sm transition cursor-pointer",
                      isSelected
                        ? isPlatinum
                          ? "bg-gradient-to-r from-[#F1F5F9] via-[#D9E0EA] to-[#9AA5B4] text-[#0F172A] shadow-md shadow-[#D9E0EA]/20 hover:brightness-105"
                          : "bg-gradient-to-r from-[#F5E0C3] via-gold to-gold-deep text-[#1B060D] shadow-md shadow-gold/25 hover:brightness-105"
                        : isPlatinum
                          ? "border border-[#D9E0EA]/50 text-[#E2E8F0] hover:border-[#F1F5F9] hover:bg-[#D9E0EA]/10"
                          : "border border-[#E5C178]/50 text-gold hover:border-gold hover:bg-gold/10"
                    )}
                  >
                    {isSelected && <Check className="h-4 w-4" />}
                    {isSelected ? content.selected : plan.choose}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="join" className="w-full bg-[#260812] py-16 sm:py-20 scroll-mt-24 border-t border-[#E5C178]/20" aria-labelledby="membership-join">
        <div className="container-page">
          <div className="text-center mb-8">
            <h2 id="membership-join" className="font-heading text-[#FAF0E2] heading-section">
              {content.join.heading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#EBD7C0]">{content.join.sub}</p>
          </div>
          <div className="rounded-2xl border border-[#E5C178]/30 bg-[#1B060D]/90 p-5 sm:p-8 shadow-2xl">
            <JoinForm
              content={content}
              locale={locale}
              whatsappUrl={whatsappUrl}
              propertiesHref={propertiesHref}
              tier={tier}
              onTierChange={setTier}
            />
          </div>
        </div>
      </section>
    </>
  );
}
