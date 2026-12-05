import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MembershipCardContent, MembershipTierId } from "@/lib/membership/membership-content";

/** Class strings are written out in full so Tailwind can see them. */
const THEMES: Record<
  MembershipTierId,
  {
    frame: string;
    texture: string;
    glow: string;
    sheen: string;
    titleText: string;
    tierText: string;
    priceText: string;
    subText: string;
    idText: string;
    holderText: string;
    validText: string;
    chip: string;
    chipBorder: string;
    chipLine: string;
    chromeRibbon: boolean;
    crownMark: boolean;
  }
> = {
  golden: {
    frame:
      "border-[#FFF0C2]/75 bg-[linear-gradient(132deg,#F4DE9E_0%,#DDB054_30%,#C28D30_56%,#EED180_80%,#B67F24_100%)] shadow-[0_26px_60px_rgba(0,0,0,0.65),0_0_45px_rgba(229,193,120,0.28),inset_0_1px_1px_rgba(255,250,230,0.75)]",
    texture:
      "[background:repeating-linear-gradient(115deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_3px),radial-gradient(ellipse_at_78%_30%,rgba(255,248,220,0.42)_0%,transparent_55%)]",
    glow: "bg-[radial-gradient(ellipse_at_15%_10%,rgba(255,248,225,0.45)_0%,transparent_52%)]",
    sheen: "via-[rgba(255,255,255,0.48)]",
    titleText: "text-[#2A1906]",
    tierText: "text-[#4D300C]",
    priceText: "text-[#221405]",
    subText: "text-[#4D300C]/85",
    idText: "text-[#2A1906]/90",
    holderText: "text-[#1E1104]",
    validText: "text-[#3D2408]",
    chip: "bg-[linear-gradient(135deg,#FFF3C4_0%,#C89438_52%,#F3D687_100%)]",
    chipBorder: "border-[#5E3B0F]/55",
    chipLine: "bg-[#5E3B0F]/45",
    chromeRibbon: false,
    crownMark: true,
  },
  platinum: {
    frame:
      "border-[#E2E8F0]/65 bg-[linear-gradient(132deg,#424852_0%,#1C1F26_30%,#0D0F14_55%,#2F3540_82%,#15181F_100%)] shadow-[0_28px_65px_rgba(0,0,0,0.78),0_0_42px_rgba(226,232,240,0.18),inset_0_1px_1px_rgba(255,255,255,0.35)]",
    texture:
      "[background:radial-gradient(ellipse_at_55%_45%,rgba(226,232,240,0.22)_0%,rgba(148,163,184,0.06)_42%,transparent_72%),repeating-linear-gradient(125deg,rgba(255,255,255,0.04)_0px,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_3px)]",
    glow: "bg-[radial-gradient(ellipse_at_18%_8%,rgba(241,245,249,0.28)_0%,transparent_54%)]",
    sheen: "via-[rgba(241,245,249,0.32)]",
    titleText: "text-[#F8FAFC]",
    tierText: "text-[#CBD5E1]",
    priceText: "text-[#FFFFFF]",
    subText: "text-[#94A3B8]",
    idText: "text-[#F1F5F9]/95",
    holderText: "text-[#F8FAFC]",
    validText: "text-[#E2E8F0]",
    chip: "bg-[linear-gradient(135deg,#F8FAFC_0%,#94A3B8_52%,#E2E8F0_100%)]",
    chipBorder: "border-[#334155]/70",
    chipLine: "bg-[#1E293B]/45",
    chromeRibbon: true,
    crownMark: false,
  },
};

/**
 * The Flatel member card, in brushed champagne gold or liquid platinum.
 * Sizes use container-query units so the whole card scales with its width;
 * the card is a brand artefact, so it stays left-to-right in Arabic too.
 */
export function MembershipCard({
  content,
  className,
  sheenDelaySeconds,
}: {
  content: MembershipCardContent;
  className?: string;
  /** Optional animation delay in seconds so Platinum (0s) and Golden (4.5s) shimmer alternately. */
  sheenDelaySeconds?: number;
}) {
  const theme = THEMES[content.tier];
  const delaySec = sheenDelaySeconds ?? (content.tier === "golden" ? 4.5 : 0);

  return (
    <div
      dir="ltr"
      className={cn("w-full max-w-[440px] [perspective:950px]", className)}
      role="img"
      aria-label={`Flatel ${content.cardTier} member card`}
    >
      <div
        className={cn(
          "group relative aspect-[1.586] w-full overflow-hidden rounded-[5.5%/8.7%] border transition-transform duration-500 ease-out motion-safe:hover:[transform:rotateY(-13deg)_rotateX(7deg)_scale(1.03)] motion-safe:active:[transform:rotateY(-15deg)_rotateX(8deg)_scale(1.01)]",
          theme.frame
        )}
        style={{ containerType: "inline-size", transformStyle: "preserve-3d" }}
      >
        {/* Brushed metallic / liquid-silk surface texture */}
        <div aria-hidden="true" className={cn("absolute inset-0", theme.texture)} />
        <div aria-hidden="true" className={cn("absolute inset-0", theme.glow)} />

        {/* Sleek brushed chrome vertical ribbon on Platinum card */}
        {theme.chromeRibbon && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-[9.5%] w-[6.2%] bg-[linear-gradient(180deg,#F8FAFC_0%,#94A3B8_22%,#E2E8F0_48%,#64748B_72%,#F1F5F9_100%)] opacity-85 shadow-[0_0_16px_rgba(226,232,240,0.3)]"
          />
        )}

        {/* Alternating light sweep: 9s total cycle = 4.5s interval between Platinum and Golden */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-transparent motion-safe:animate-[card-sheen_9s_ease-in-out_infinite]",
            theme.sheen
          )}
          style={{ animationDelay: `${delaySec}s` }}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-[6.5cqw]">
          <div className="flex items-start justify-between">
            <div>
              <p className={cn("font-heading text-[7.4cqw] font-semibold leading-none tracking-[0.18em]", theme.titleText)}>
                {content.cardTitle}
              </p>
              <p className={cn("mt-[1.2cqw] text-[2.6cqw] font-semibold tracking-[0.42em]", theme.tierText)}>
                {content.cardTier}
              </p>
            </div>
            <div className={cn("text-right", theme.chromeRibbon && "pr-[11.5cqw]")}>
              {theme.crownMark ? (
                <div className="flex flex-col items-end">
                  <Crown className="h-[4.8cqw] w-[4.8cqw] text-[#3D2408]/85 mb-[0.8cqw]" />
                  <p className={cn("font-mono text-[5.4cqw] font-bold leading-none", theme.priceText)}>
                    {content.price}
                  </p>
                </div>
              ) : (
                <>
                  <p className={cn("font-mono text-[5.8cqw] font-bold leading-none", theme.priceText)}>
                    {content.price}
                  </p>
                  <p className={cn("mt-[1cqw] text-[2.1cqw] tracking-[0.18em]", theme.subText)}>ONE-TIME</p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-[4cqw]">
            {/* Metallic EMV Chip */}
            <div
              aria-hidden="true"
              className={cn(
                "relative h-[9.5cqw] w-[13cqw] rounded-[1.6cqw] border shadow-xs",
                theme.chip,
                theme.chipBorder
              )}
            >
              <span className={cn("absolute inset-x-0 top-1/2 h-px", theme.chipLine)} />
              <span className={cn("absolute inset-y-0 left-1/3 w-px", theme.chipLine)} />
              <span className={cn("absolute inset-y-0 right-1/3 w-px", theme.chipLine)} />
            </div>
            <p className={cn("font-mono text-[4.4cqw] font-medium tracking-[0.28em]", theme.idText)}>
              {content.cardId}
            </p>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className={cn("text-[2cqw] font-medium tracking-[0.26em]", theme.subText)}>MEMBER</p>
              <p className={cn("mt-[0.8cqw] text-[3.6cqw] font-semibold tracking-[0.18em]", theme.holderText)}>
                {content.cardHolder}
              </p>
            </div>
            <p className={cn("text-[2.3cqw] font-semibold tracking-[0.18em]", theme.validText, theme.chromeRibbon && "pr-[11.5cqw]")}>
              {content.cardValid}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
