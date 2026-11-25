import { SITE_URL as url } from "@/lib/site-url";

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
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD requiere el JSON crudo en el script; `<` se escapa como \u003c para que un texto con `</script>` no cierre la etiqueta.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
