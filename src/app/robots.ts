import type { MetadataRoute } from "next";
import { SITE_URL } from "@/features/marketing/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api/", "/invitation/", "/admin/preview-frame/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
