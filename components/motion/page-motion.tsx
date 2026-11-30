"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/** Task flows where people work fast and repeatedly: no press motion. */
const SKIP_PREFIXES = ["/admin", "/ar/admin", "/checkout", "/ar/checkout"];

/**
 * Route-level wrapper. Global fade-up / scroll-reveal entrance animations are
 * intentionally disabled so pages and sections render immediately on navigation.
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const skipped = SKIP_PREFIXES.some((p) => pathname.startsWith(p));

  return (
    <div className="contents" data-no-motion={skipped ? "" : undefined}>
      {children}
    </div>
  );
}
