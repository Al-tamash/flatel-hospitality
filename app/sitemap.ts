import type { MetadataRoute } from "next";
import { BRANCH_PROFILES } from "@/lib/branch-data";
import { MOCK_ROOMS } from "@/lib/mock-rooms";
import { PURPOSE_IDS } from "@/lib/purpose/purpose-services";
import { publicPageAlternates } from "@/lib/site-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/properties", "/branches", "/hospitals", "/membership", "/policies", "/list-property",
    ...Object.keys(BRANCH_PROFILES).map((slug) => `/branches/${slug}`),
    ...MOCK_ROOMS.map(({ slug }) => `/properties/${slug}`),
    ...PURPOSE_IDS.map((purpose) => `/stays/${purpose}`),
  ];

  return paths.flatMap((path) => {
    const english = publicPageAlternates(path, "en");
    const arabic = publicPageAlternates(path, "ar");
    const languages = english.languages;
    return [english, arabic].map(({ canonical }) => ({
      url: canonical,
      alternates: { languages },
    }));
  });
}
