import type { Metadata } from "next";
import type { ReactNode } from "react";
import { publicPageAlternates } from "@/lib/site-seo";

export const metadata: Metadata = { alternates: publicPageAlternates("/list-property", "ar") };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
