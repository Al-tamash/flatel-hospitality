import type { Metadata } from "next";

export const FLATEL_SITE_ORIGIN = "https://flatelhospitality.com";

export function publicPageAlternates(path: string, locale: "en" | "ar") {
  const english = new URL(path, FLATEL_SITE_ORIGIN).href;
  const arabic = new URL(path === "/" ? "/ar" : `/ar${path}`, FLATEL_SITE_ORIGIN).href;
  return {
    canonical: locale === "en" ? english : arabic,
    languages: { en: english, ar: arabic, "x-default": english },
  } satisfies NonNullable<Metadata["alternates"]>;
}
