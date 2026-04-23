"use server";

import { auth } from "@clerk/nextjs/server";
import { cartService } from "@/services/cart.service";
import { revalidatePath } from "next/cache";

export async function getCartAction(): Promise<any> {
  const { userId } = await auth();
  if (!userId) return null;

  const cart = await cartService.getCart(userId);
  if (!cart) return null;

  // Transform Decimals and dates to plain values for serialization
  return {
    ...cart,
    createdAt: cart.createdAt.toISOString(),
    items: cart.items.map(item => ({
      ...item,
      product: {
        ...item.product,
        price: Number(item.product.price),
        createdAt: item.product.createdAt.toISOString(),
        updatedAt: item.product.updatedAt.toISOString(),
        images: item.product.images.map(img => ({
          ...img,
          createdAt: img.createdAt.toISOString()
        }))
      },
      variant: item.variant ? {
        ...item.variant,
        price: item.variant.price ? Number(item.variant.price) : null
      } : null
    }))
  };
}

export async function addToCartAction(productId: string, variantId?: string, quantity: number = 1) {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.addToCart(userId, productId, variantId, quantity);
  revalidatePath("/");
  return result;
}

export async function updateCartItemQuantityAction(itemId: string, quantity: number) {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.updateQuantity(userId, itemId, quantity);
  revalidatePath("/");
  return result;
}

export async function removeCartItemAction(itemId: string) {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.removeItem(userId, itemId);
  revalidatePath("/");
  return result;
}

export async function clearCartAction() {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  const result = await cartService.clearCart(userId);
  revalidatePath("/");
  return result;
}
