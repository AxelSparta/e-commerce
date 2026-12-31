"use server";

import { auth } from "@clerk/nextjs/server";
import { cartService } from "@/services/cart.service";
import { revalidatePath } from "next/cache";
import type { SerializedCartWithItems } from "@/types/prisma";

type CartActionResult = { success: true } | { success: false; error: string };

async function runCartMutation(
  label: string,
  mutation: (clerkId: string) => Promise<unknown>,
): Promise<CartActionResult> {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Iniciá sesión para usar el carrito" };
  }

  try {
    await mutation(userId);
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error(`Error en ${label}:`, error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el carrito",
    };
  }
}

export async function getCartAction(): Promise<SerializedCartWithItems | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const cart = await cartService.getCart(userId);
  if (!cart) return null;

  return {
    ...cart,
    items: cart.items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        price: Number(item.product.price),
        compareAtPrice: item.product.compareAtPrice
          ? Number(item.product.compareAtPrice)
          : null,
      },
      variant: item.variant
        ? {
            ...item.variant,
            price: item.variant.price ? Number(item.variant.price) : null,
          }
        : null,
    })),
  };
}

export async function addToCartAction(
  productId: string,
  variantId?: string,
  quantity: number = 1,
): Promise<CartActionResult> {
  return runCartMutation("addToCart", (clerkId) =>
    cartService.addToCart(clerkId, { productId, variantId, quantity }),
  );
}

/** Agrega las piezas de "Armá tu PC". `errors` lista las que no entraron. */
export async function addPartsToCartAction(productIds: string[]) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Iniciá sesión para usar el carrito" };
  }
  if (!Array.isArray(productIds) || productIds.length > 20) {
    return { success: false, error: "Selección inválida" };
  }
  const errors = await cartService.addMany(userId, productIds);
  revalidatePath("/");
  return { success: errors.length < productIds.length, errors };
}

export async function updateCartItemQuantityAction(
  itemId: string,
  quantity: number,
): Promise<CartActionResult> {
  return runCartMutation("updateCartItemQuantity", (clerkId) =>
    cartService.updateQuantity(clerkId, { itemId, quantity }),
  );
}

export async function removeCartItemAction(
  itemId: string,
): Promise<CartActionResult> {
  return runCartMutation("removeCartItem", (clerkId) =>
    cartService.removeItem(clerkId, itemId),
  );
}

export async function clearCartAction(): Promise<CartActionResult> {
  return runCartMutation("clearCart", (clerkId) =>
    cartService.clearCart(clerkId),
  );
}
