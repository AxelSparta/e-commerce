import type { MetadataRoute } from "next";
import { SITE_URL as url } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/api/", "/checkout/"],
    },
    sitemap: `${url}/sitemap.xml`,
  };
}
