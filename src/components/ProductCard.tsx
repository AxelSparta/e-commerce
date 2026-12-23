import Image from "next/image";
import Link from "next/link";
import type { SerializedProductWithImages } from "@/types/prisma";
import { Eye, SlidersHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import { AddToCartButton } from "./products/AddToCartButton";
import { ProductPrice } from "./products/ProductPrice";

/** Con variantes hay que elegir una: lleva al detalle en vez de agregar. */
function CardCartButton({
  product,
  ...props
}: {
  product: SerializedProductWithImages;
  variant: "secondary" | "outline";
  size: "icon" | "sm";
  className: string;
}) {
  if (product.variants.length > 0) {
    return (
      <Button asChild {...props}>
        <Link
          href={`/products/${product.slug}`}
          aria-label={`Elegir opciones de ${product.name}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </Link>
      </Button>
    );
  }
  return (
    <AddToCartButton
      productId={product.id}
      disabled={product.stock <= 0}
      showText={false}
      {...props}
    />
  );
}

export function ProductCard({
  product,
}: {
  product: SerializedProductWithImages;
}) {
  return (
    <div className="group bg-card border border-border/50 rounded-2xl overflow-hidden hover:shadow-2xl hover:border-principal/30 transition-all duration-300 flex flex-col">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.images[0]?.imageUrl ? (
          <Image
            src={product.images[0].imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-muted-foreground/60 font-medium select-none">
              Sin imagen
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <Link href={`/products/${product.slug}`}>
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full shadow-lg"
              aria-label="Ver detalle del producto"
            >
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
          <CardCartButton
            product={product}
            variant="secondary"
            size="icon"
            className="rounded-full shadow-lg"
          />
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-2">
          <Link
            href={`/products/${product.slug}`}
            className="hover:text-principal transition-colors"
          >
            <h2 className="text-base font-bold line-clamp-2 leading-tight h-10">
              {product.name}
            </h2>
          </Link>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <ProductPrice
            price={product.price}
            compareAtPrice={product.compareAtPrice}
          />

          <CardCartButton
            product={product}
            variant="outline"
            size="sm"
            className="rounded-full border-principal/20 hover:bg-principal hover:text-white transition-all"
          />
        </div>
      </div>
    </div>
  );
}
