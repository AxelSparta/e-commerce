"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Loader2 } from "lucide-react";
import { addToCartAction } from "@/actions/cart.actions";
import { toast } from "sonner";

interface AddToCartButtonProps {
  productId: string;
  disabled?: boolean;
}

export function AddToCartButton({ productId, disabled }: AddToCartButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleAddToCart = () => {
    startTransition(async () => {
      try {
        await addToCartAction(productId);
        toast.success("Producto añadido al carrito");
      } catch (error) {
        toast.error("Error al añadir al carrito. ¿Has iniciado sesión?");
        console.error(error);
      }
    });
  };

  return (
    <Button
      size="lg"
      className="flex-1 h-12 sm:h-14 rounded-xl bg-principal hover:bg-principal/90 text-base sm:text-lg font-bold shadow-lg shadow-principal/20 group text-white"
      onClick={handleAddToCart}
      disabled={disabled || isPending}
    >      {isPending ? (
        <Loader2 className="mr-3 w-5 h-5 animate-spin" />
      ) : (
        <ShoppingCart className="mr-3 w-5 h-5 group-hover:scale-110 transition-transform" />
      )}
      {isPending ? "AÑADIENDO..." : "AÑADIR AL CARRITO"}
    </Button>
  );
}
