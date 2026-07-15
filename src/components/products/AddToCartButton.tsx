"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Loader2 } from "lucide-react";
import { addToCartAction } from "@/actions/cart.actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";

interface AddToCartButtonProps {
  // ... (omitting interface for brevity in replace call, but keeping it in the final string)
  productId: string;
  disabled?: boolean;
  className?: string;
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "principal";
  size?: "default" | "sm" | "lg" | "icon";
  showText?: boolean;
  label?: string;
}

export function AddToCartButton({
  productId,
  disabled,
  className,
  variant = "principal",
  size = "lg",
  showText = true,
  label,
}: AddToCartButtonProps) {
  const [isPending, startTransition] = useTransition();
  const { refreshCart } = useCart();

  const handleAddToCart = () => {
    startTransition(async () => {
      try {
        await addToCartAction(productId);
        await refreshCart();
        toast.success("Producto añadido al carrito");
      } catch (error) {
        toast.error("Error al añadir al carrito. ¿Has iniciado sesión?");
        console.error(error);
      }
    });
  };

  const isPrincipal = variant === "principal";

  return (
    <Button
      variant={isPrincipal ? "default" : variant}
      size={size}
      className={cn(
        isPrincipal &&
          "flex-1 h-12 sm:h-14 rounded-xl bg-principal hover:bg-principal/90 text-base sm:text-lg font-bold shadow-lg shadow-principal/20 group text-white",
        className,
      )}
      onClick={handleAddToCart}
      disabled={disabled || isPending}
      aria-label={showText ? undefined : label || "Añadir al carrito"}
    >
      {isPending ? (
        <Loader2 className={cn("w-5 h-5 animate-spin", showText && "mr-2")} />
      ) : (
        <ShoppingCart
          className={cn(
            "w-4 h-4 transition-transform group-hover:scale-110",
            showText && "mr-2",
          )}
        />
      )}
      {showText && (isPending ? "Añadiendo..." : label || "Añadir al carrito")}
    </Button>
  );
}
