"use server";

import { auth } from "@clerk/nextjs/server";
import { orderService } from "@/services/order.service";
import { revalidatePath } from "next/cache";

export async function createOrderAction(addressId: string) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    throw new Error("Unauthorized");
  }

  try {
    const order = await orderService.createOrderFromCart(clerkId, addressId);
    revalidatePath("/checkout");
    revalidatePath("/profile/orders");
    return { success: true, order };
  } catch (error) {
    console.error("Error creating order:", error);
    return { success: false, error: (error as Error).message };
  }
}

export async function getOrdersAction() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    throw new Error("Unauthorized");
  }

  try {
    const orders = await orderService.getOrders(clerkId);
    return { success: true, orders };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
