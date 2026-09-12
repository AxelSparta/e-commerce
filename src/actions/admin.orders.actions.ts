"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { orderService } from "@/services/order.service";
import type { OrderStatus } from "@/generated/prisma/client";
import type { OrderFindAllFilters } from "@/repositories/order.repository";

export async function getOrdersAction(filters: OrderFindAllFilters = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  return orderService.getAllOrders(filters);
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    await orderService.updateOrderStatus(orderId, status);
    revalidatePath("/dashboard/ordenes");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar orden:", error);
    return { success: false, error: (error as Error).message };
  }
}
