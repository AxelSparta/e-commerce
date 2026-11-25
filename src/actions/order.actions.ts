"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";

export async function createCheckoutPreferenceAction(addressId: string) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return { success: false, error: "No autorizado" };
  }

  try {
    const { orderId, initPoint } =
      await paymentService.createCheckoutPreference(clerkId, addressId);

    revalidatePath("/checkout");
    revalidatePath("/profile/orders");

    return { success: true, initPoint, orderId };
  } catch (error) {
    // El servicio ya traduce los errores de MP a un mensaje genérico; los de
    // negocio (stock, dirección, productos inactivos) se muestran tal cual.
    console.error("Error en el checkout:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error al crear la preferencia de pago",
    };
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
