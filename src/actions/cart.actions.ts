"use server";

import { auth } from "@clerk/nextjs/server";
import { cartService } from "@/services/cart.service";

export async function addToCartAction(productId: string) {
  const { userId } = await auth();

  if (!userId) throw new Error("Unauthorized");

  await cartService.addToCart(userId, productId);
}
