"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin, toActionError } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { orderService } from "@/services/order.service";
import type { OrderStatus } from "@/generated/prisma/client";
import type { OrderFindAllFilters } from "@/repositories/order.repository";

export async function getOrdersAction(filters: OrderFindAllFilters = {}) {
  try {
    await requireAdmin();
    const orders = await orderService.getAllOrders(filters);
    return { success: true, data: orders };
  } catch (error) {
    console.error("Error al obtener órdenes:", error);
    return {
      success: false,
      error: toActionError(error, "Error al obtener las órdenes"),
    };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
) {
  try {
    await requireAdmin();
    await orderService.updateOrderStatus(orderId, status);
    revalidatePath("/dashboard/ordenes");
    // Cancelar una orden pagada devuelve stock al catálogo.
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar orden:", error);
    return { success: false, error: toActionError(error) };
  }
}

export async function markOrderReviewedAction(orderId: string) {
  try {
    await requireAdmin();
    await orderService.markReviewed(orderId);
    revalidatePath("/dashboard/ordenes");
    return { success: true };
  } catch (error) {
    console.error("Error al marcar la orden como revisada:", error);
    return {
      success: false,
      error: toActionError(error, "No se pudo actualizar la orden"),
    };
  }
}
