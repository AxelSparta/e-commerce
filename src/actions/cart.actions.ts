"use server";

import { auth } from "@clerk/nextjs/server";
import { cartService } from "@/services/cart.service";
import { revalidatePath } from "next/cache";
import type { SerializedCartWithItems } from "@/types/prisma";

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
): Promise<unknown> {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.addToCart(
    userId,
    productId,
    variantId,
    quantity,
  );
  revalidatePath("/");
  return result;
}

export async function updateCartItemQuantityAction(
  itemId: string,
  quantity: number,
): Promise<unknown> {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.updateQuantity(userId, itemId, quantity);
  revalidatePath("/");
  return result;
}

export async function removeCartItemAction(itemId: string): Promise<unknown> {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.removeItem(userId, itemId);
  revalidatePath("/");
  return result;
}

export async function clearCartAction(): Promise<unknown> {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.clearCart(userId);
  revalidatePath("/");
  return result;
}
