import Script from "next/script";

const url = process.env.NEXT_PUBLIC_BASE_URL || "https://axlforge.com";
interface ProductJsonLdProps {
  name: string;
  description: string | null;
  price: number;
  imageUrl?: string;
  slug: string;
  stock: number;
  categoryName?: string;
}

export function ProductJsonLd({
  name,
  description,
  price,
  imageUrl,
  slug,
  stock,
  categoryName,
}: ProductJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description || "",
    image: imageUrl,
    url: `${url}/products/${slug}`,
    offers: {
      "@type": "Offer",
      price: price.toString(),
      priceCurrency: "ARS",
      availability:
        stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${url}/products/${slug}`,
    },
    ...(categoryName && { category: categoryName }),
  };

  return (
    <Script
      id={`product-jsonld-${slug}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
