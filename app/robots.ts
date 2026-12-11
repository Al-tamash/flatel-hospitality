import type { MetadataRoute } from "next";
import { FLATEL_SITE_ORIGIN } from "@/lib/site-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: `${FLATEL_SITE_ORIGIN}/sitemap.xml`,
  };
}
