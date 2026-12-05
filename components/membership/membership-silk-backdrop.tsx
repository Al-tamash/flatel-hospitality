import Image from "next/image";
import { cn } from "@/lib/utils";

interface MembershipSilkBackdropProps {
  /** Mirror horizontally for Arabic RTL layouts so the deep maroon canvas stays behind the text. */
  isRtl?: boolean;
  /** Compact variant for the homepage strip vs full-bleed variant for the /membership hero. */
  variant?: "hero" | "strip";
  className?: string;
}

/**
 * Photorealistic Royal Maroon & Champagne Gold satin silk backdrop
 * scoped exclusively to Flatel O Signature Membership (Hero & Homepage Strip).
 */
export function MembershipSilkBackdrop({
  isRtl = false,
  variant = "hero",
  className,
}: MembershipSilkBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none bg-[#1B060D]",
        isRtl && "scale-x-[-1]",
        className
      )}
    >
      <Image
        src="/images/membership-silk-bg.jpg"
        alt=""
        fill
        sizes="100vw"
        className={cn(
          "object-cover",
          variant === "strip" ? "object-center" : "object-right sm:object-center"
        )}
        priority={false}
      />

      {/* Subtle directional maroon scrim so left-hand typography remains razor-sharp while gold silk glows */}
      <div
        className={cn(
          "absolute inset-0",
          variant === "strip"
            ? "bg-gradient-to-r from-[#1A040B]/78 from-12% via-[#230610]/42 via-48% to-transparent to-76%"
            : "bg-gradient-to-r from-[#1A040B]/72 from-10% via-[#230610]/36 via-46% to-transparent to-74%"
        )}
      />

      {/* Mobile vertical maroon scrim over the top copy block so centered text never sits directly on bright gold silk */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A040B]/78 via-[#1F050E]/58 via-45% to-transparent lg:hidden" />
    </div>
  );
}
