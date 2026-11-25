"use server";

import { auth } from "@clerk/nextjs/server";
import { ORDER_CURRENCY, orderService } from "@/services/order.service";
import { revalidatePath } from "next/cache";
import { preference } from "@/lib/mercadopago";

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

export async function createCheckoutPreferenceAction(addressId: string) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return { success: false, error: "Unauthorized" };
  }

  let order: Awaited<ReturnType<typeof orderService.createOrderFromCart>>;
  try {
    order = await orderService.createOrderFromCart(clerkId, addressId);
  } catch (error) {
    // Errores de negocio (stock, dirección, productos inactivos): se muestran.
    console.error("Error creating order for checkout:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "No se pudo crear la orden",
    };
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const result = await preference.create({
      body: {
        items: order.items.map((item) => ({
          id: item.product?.id || item.productId || "unknown",
          title: item.product?.name || "Producto",
          quantity: item.quantity,
          unit_price: Number(item.unitPrice),
          currency_id: ORDER_CURRENCY,
        })),
        metadata: {
          clerk_id: clerkId,
          order_id: order.id,
        },
        back_urls: {
          success: `${baseUrl}/checkout/success`,
          failure: `${baseUrl}/checkout`,
          pending: `${baseUrl}/checkout`,
        },
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
      },
    });

    revalidatePath("/checkout");
    revalidatePath("/profile/orders");

    return { success: true, initPoint: result.init_point, orderId: order.id };
  } catch (error) {
    console.error("Error creating checkout preference:", error);
    return { success: false, error: "Error al crear la preferencia de pago" };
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
