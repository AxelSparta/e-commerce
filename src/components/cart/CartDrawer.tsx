"use client";

import { useEffect, useState, useTransition, useCallback } from "react";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Loader2,
  ShoppingBag,
  AlertTriangle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  getCartAction,
  updateCartItemQuantityAction,
  removeCartItemAction,
} from "@/actions/cart.actions";
import Image from "next/image";
import { toast } from "sonner";
import Link from "next/link";
import { getUnitPrice } from "@/lib/item-price";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import type { SerializedCartWithItems } from "@/types/prisma";

export function CartDrawer({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<SerializedCartWithItems | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const { refreshCart } = useCart();

  const fetchCart = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = (await getCartAction()) as SerializedCartWithItems | null;
      setCart(data);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchCart();
    }
  }, [isOpen, fetchCart]);

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    startTransition(async () => {
      const result = await updateCartItemQuantityAction(itemId, newQuantity);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      await Promise.all([fetchCart(), refreshCart()]);
    });
  };

  const handleRemoveItem = (itemId: string) => {
    startTransition(async () => {
      const result = await removeCartItemAction(itemId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      await Promise.all([fetchCart(), refreshCart()]);
      toast.success("Producto eliminado del carrito");
    });
  };

  const totalItems =
    cart?.items?.reduce((acc: number, item) => acc + item.quantity, 0) || 0;
  const totalPrice =
    cart?.items?.reduce(
      (acc: number, item) => acc + getUnitPrice(item) * item.quantity,
      0,
    ) || 0;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-6 pb-2">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            Tu Carrito ({totalItems})
          </SheetTitle>
        </SheetHeader>

        <Separator />

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && !cart ? (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-principal" />
              <p className="text-sm text-muted-foreground">
                Cargando carrito...
              </p>
            </div>
          ) : (cart?.items?.length ?? 0) > 0 ? (
            <div className="space-y-6">
              {cart?.items.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex gap-4",
                    !item.product.isActive && "opacity-60",
                  )}
                >
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted border border-border/50 shrink-0">
                    {item.product.images[0]?.imageUrl ? (
                      <Image
                        src={item.product.images[0].imageUrl}
                        alt={item.product.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] text-muted-foreground/60 font-medium select-none">
                          Sin imagen
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold line-clamp-1">
                          {item.product.name}
                        </h4>
                        {!item.product.isActive && (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-destructive bg-destructive/10 px-1.5 py-0.5 rounded shrink-0"
                            title="Producto no disponible"
                          >
                            <AlertTriangle className="size-3" />
                            No disponible
                          </span>
                        )}
                      </div>
                      {item.variant && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.variant.name}
                        </p>
                      )}
                      <p className="text-sm font-black text-principal mt-1">
                        ${getUnitPrice(item).toLocaleString("es-ES")}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border rounded-lg bg-background">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={isPending || item.quantity <= 1}
                          className="p-1 hover:bg-muted disabled:opacity-50 transition-colors"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={
                            isPending ||
                            item.quantity >=
                              (item.variant?.stock ?? item.product.stock)
                          }
                          className="p-1 hover:bg-muted disabled:opacity-50 transition-colors"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isPending}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                <ShoppingCart className="w-10 h-10 text-muted-foreground/50" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Tu carrito está vacío</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Parece que aún no has añadido nada.
                </p>
              </div>
              <Button
                asChild
                variant="outline"
                className="rounded-full px-8 mt-2"
                onClick={() => setIsOpen(false)}
              >
                <Link href="/products">Ir a la tienda</Link>
              </Button>
            </div>
          )}
        </div>

        {(cart?.items?.length ?? 0) > 0 && (
          <div className="p-6 border-t bg-muted/30">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-base">
                <span className="font-medium">Subtotal</span>
                <span className="font-bold">
                  ${totalPrice.toLocaleString("es-ES")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Impuestos y envío calculados en el checkout.
              </p>

              {cart?.items.some((item) => !item.product.isActive) && (
                <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/10 p-3 rounded-lg">
                  <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                  <p>
                    Hay productos que ya no están disponibles. Eliminalos del
                    carrito para poder finalizar la compra.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                {cart?.items.some((item) => !item.product.isActive) ? (
                  <Button
                    disabled
                    className="w-full rounded-xl bg-principal font-bold h-12 opacity-50 cursor-not-allowed"
                  >
                    FINALIZAR COMPRA
                  </Button>
                ) : (
                  <Button
                    className="w-full rounded-xl bg-principal hover:bg-principal/90 font-bold h-12 shadow-lg shadow-principal/20"
                    asChild
                    onClick={() => setIsOpen(false)}
                  >
                    <Link href="/checkout">FINALIZAR COMPRA</Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="w-full text-muted-foreground font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Continuar comprando
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
