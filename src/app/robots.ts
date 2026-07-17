import type { MetadataRoute } from "next";
const url = process.env.NEXT_PUBLIC_BASE_URL || "https://axlforge.com";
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
