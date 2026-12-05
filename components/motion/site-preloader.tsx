"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

const STORAGE_KEY = "flatel_preloader_seen";
const SKIP_PREFIXES = ["/admin", "/ar/admin", "/checkout", "/ar/checkout"];

/**
 * Editorial SVG line-drawing preloader inspired by luxury hospitality monograms,
 * styled strictly in Flatel's obsidian-and-gold design system.
 * Plays once per browser session (~1.9s), skips operational routes and reduced-motion users.
 */
export function SitePreloader() {
  const pathname = usePathname();
  const [active, setActive] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      // Ignore storage access errors in strict privacy modes.
    }

    const frameId = window.requestAnimationFrame(() => {
      setActive(true);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  React.useEffect(() => {
    if (!active || !rootRef.current) return;

    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors in strict privacy modes.
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const drawPaths = gsap.utils.toArray<SVGGeometryElement>("[data-draw]");
      drawPaths.forEach((el) => {
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = prevOverflow;
          setActive(false);
        },
      });

      // 1. Draw outer architectural frame & inner geometric diamond lines
      tl.to("[data-draw='outer']", {
        strokeDashoffset: 0,
        duration: 0.72,
        ease: "power2.inOut",
        stagger: 0.08,
      })
        .to(
          "[data-draw='inner']",
          {
            strokeDashoffset: 0,
            duration: 0.62,
            ease: "power2.inOut",
            stagger: 0.06,
          },
          0.18
        )
        // 2. Reveal the central F monogram and wordmark
        .fromTo(
          "[data-reveal='wordmark']",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.08 },
          0.55
        )
        // 3. Brief luxury hold, then retract inner geometry and expand outer corners outward
        .to(
          "[data-draw='inner']",
          {
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
          },
          1.25
        )
        .to(
          "[data-frame-group]",
          {
            scale: 1.14,
            opacity: 0,
            duration: 0.42,
            ease: "power2.inOut",
          },
          1.35
        )
        .to(
          "[data-reveal='wordmark']",
          {
            opacity: 0,
            y: -6,
            duration: 0.3,
            ease: "power2.in",
          },
          1.38
        )
        // 4. Lift the obsidian curtain cleanly
        .to(
          rootRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: "power2.out",
          },
          1.52
        );
    }, rootRef);

    return () => {
      ctx.revert();
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Flatel Hospitality"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas text-fg select-none"
    >
      {/* Subtle radial gold warmth matching the Flatel obsidian palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,193,120,0.08)_0%,transparent_58%)]"
      />

      <div className="relative flex flex-col items-center gap-6 px-6">
        {/* Geometric SVG Line-Drawing Monogram */}
        <svg
          data-frame-group
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-28 w-28 sm:h-32 sm:w-32 text-gold"
          aria-hidden="true"
        >
          {/* Outer architectural square */}
          <path
            data-draw="outer"
            d="M24 24 H136 V136 H24 Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />
          {/* Corner accent brackets */}
          <path
            data-draw="outer"
            d="M14 42 V14 H42 M118 14 H146 V42 M146 118 V146 H118 M42 146 H14 V118"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeOpacity="0.45"
          />
          {/* Interlocking inner diamond (hospitality lattice motif) */}
          <path
            data-draw="inner"
            d="M80 18 L142 80 L80 142 L18 80 Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />
          {/* Inner octagonal accent ring */}
          <circle
            data-draw="inner"
            cx="80"
            cy="80"
            r="38"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.4"
          />
          {/* Clean geometric F monogram stroke */}
          <path
            data-draw="inner"
            d="M66 104 V56 H98 M66 80 H90"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
        </svg>

        {/* Wordmark */}
        <div className="flex flex-col items-center text-center">
          <span
            data-reveal="wordmark"
            className="font-heading text-2xl sm:text-3xl tracking-[0.28em] text-fg opacity-0"
          >
            FLATEL
          </span>
          <span
            data-reveal="wordmark"
            className="mt-2 h-px w-12 bg-gradient-to-r from-transparent via-gold/70 to-transparent opacity-0"
          />
          <span
            data-reveal="wordmark"
            className="mt-2 text-[11px] font-medium uppercase tracking-[0.34em] text-gold/90 opacity-0"
          >
            HOSPITALITY
          </span>
        </div>
      </div>
    </div>
  );
}
