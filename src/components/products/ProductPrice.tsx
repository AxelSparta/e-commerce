import { getDiscountPercent } from "@/lib/discount";
import { cn } from "@/lib/utils";

interface ProductPriceProps {
  price: number;
  /** Precio anterior: si es mayor que `price`, se muestra tachado. */
  compareAtPrice: number | null;
  size?: "sm" | "lg";
}

export function ProductPrice({
  price,
  compareAtPrice,
  size = "sm",
}: ProductPriceProps) {
  const discount = getDiscountPercent(price, compareAtPrice);

  return (
    <div className="flex flex-col">
      {discount !== null && (
        <div
          className={cn(
            "flex items-center gap-2",
            size === "lg" ? "text-lg mb-1" : "text-xs",
          )}
        >
          <span className="sr-only">Precio anterior:</span>
          <s className="text-muted-foreground">
            ${compareAtPrice?.toLocaleString("es-ES")}
          </s>
          {discount > 0 && (
            <span className="font-bold text-green-600">-{discount}%</span>
          )}
          <span className="sr-only">Precio actual:</span>
        </div>
      )}
      <span
        className={cn(
          "text-principal",
          size === "lg"
            ? "text-4xl font-bold tracking-tight"
            : "text-xl font-black",
        )}
      >
        ${price.toLocaleString("es-ES")}
      </span>
    </div>
  );
}
