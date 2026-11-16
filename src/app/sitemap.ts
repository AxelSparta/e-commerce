import { productService } from "@/services/product.service";
import type { MetadataRoute } from "next";
const url = process.env.NEXT_PUBLIC_BASE_URL || "https://axlforge.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await productService.getProducts();

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${url}/products/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${url}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...productUrls,
  ];
}
