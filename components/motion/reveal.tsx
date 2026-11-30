"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  stagger?: string;
  y?: number;
  delay?: number;
  duration?: number;
  start?: string;
}

/** Static wrapper (scroll-triggered entrance animations disabled per client request). */
export function Reveal({ children, className }: RevealProps) {
  return (
    <div data-motion className={cn(className)}>
      {children}
    </div>
  );
}
