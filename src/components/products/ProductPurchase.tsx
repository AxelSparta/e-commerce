"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { type ReactNode, useState } from "react";
import { AddToCartButton } from "@/components/products/AddToCartButton";
import { FavoriteButton } from "@/components/products/FavoriteButton";
import { ProductPrice } from "@/components/products/ProductPrice";
import { Button } from "@/components/ui/button";

interface ProductPurchaseProps {
  product: {
    id: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    variants: {
      id: string;
      name: string;
      price: number | null;
      stock: number;
    }[];
  };
  /** Descripción: va entre el precio y las opciones. */
  children: ReactNode;
}

/** Precio, opciones, stock y botones: todo depende de la variante elegida. */
export function ProductPurchase({ product, children }: ProductPurchaseProps) {
  const { variants } = product;
  const [variantId, setVariantId] = useState<string | undefined>(
    () => (variants.find((v) => v.stock > 0) ?? variants[0])?.id,
  );
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const stock = variant ? variant.stock : product.stock;

  return (
    <>
      <div className="mb-6">
        <ProductPrice
          price={variant?.price ?? product.price}
          // El precio anterior es el del producto: no se compara con el propio
          // de una variante.
          compareAtPrice={variant?.price ? null : product.compareAtPrice}
          size="lg"
        />
      </div>

      {children}

      <div className="space-y-6 mb-8">
        {variants.length > 0 && (
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Opciones disponibles
            </legend>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => (
                <Button
                  key={v.id}
                  variant={v.id === variant?.id ? "default" : "outline"}
                  size="sm"
                  className="rounded-full"
                  aria-pressed={v.id === variant?.id}
                  onClick={() => setVariantId(v.id)}
                >
                  {v.name}
                  {v.stock <= 0 && " (agotado)"}
                </Button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex items-center gap-2">
          {stock > 0 ? (
            <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium border border-green-100">
              <CheckCircle2 className="w-4 h-4" />
              En stock ({stock} {stock === 1 ? "unidad" : "unidades"})
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium border border-red-100">
              <XCircle className="w-4 h-4" />
              Agotado
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-10">
        <AddToCartButton
          productId={product.id}
          variantId={variant?.id}
          disabled={stock <= 0}
        />
        <FavoriteButton productId={product.id} />
      </div>
    </>
  );
}
