import { preference } from "@/lib/mercadopago";
import { ORDER_CURRENCY, orderService } from "@/services/order.service";

/** Tiempo que la preferencia de MP acepta pagos desde que se crea. */
const PREFERENCE_TTL_MS = 60 * 60 * 1000;

export interface CheckoutPreference {
  orderId: string;
  initPoint: string;
}

export class PaymentService {
  /**
   * Guarda el carrito como orden PENDING y crea la preferencia de Mercado
   * Pago para pagarla. Los errores de negocio (stock, dirección, productos
   * inactivos) se propagan con su mensaje; los de MP, con uno genérico.
   */
  async createCheckoutPreference(
    clerkId: string,
    addressId: string,
  ): Promise<CheckoutPreference> {
    const order = await orderService.createOrderFromCart(clerkId, addressId);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const now = Date.now();

    try {
      const result = await preference.create({
        body: {
          items: order.items.map((item) => ({
            id: item.productId ?? "unknown",
            title: item.variant
              ? `${item.product?.name ?? "Producto"} (${item.variant.name})`
              : (item.product?.name ?? "Producto"),
            quantity: item.quantity,
            unit_price: Number(item.unitPrice),
            currency_id: ORDER_CURRENCY,
          })),
          external_reference: order.id,
          metadata: {
            clerk_id: clerkId,
            order_id: order.id,
          },
          back_urls: {
            success: `${baseUrl}/checkout/success`,
            failure: `${baseUrl}/checkout`,
            pending: `${baseUrl}/checkout/success`,
          },
          // MP rechaza auto_return si las back_urls no son https (localhost).
          ...(baseUrl.startsWith("https://") && { auto_return: "approved" }),
          // La orden PENDING se reutiliza en el próximo checkout: que una
          // preferencia vieja no quede pagable indefinidamente.
          expires: true,
          expiration_date_from: new Date(now).toISOString(),
          expiration_date_to: new Date(now + PREFERENCE_TTL_MS).toISOString(),
          notification_url: `${baseUrl}/api/webhooks/mercadopago`,
        },
      });

      if (!result.init_point) {
        throw new Error("Mercado Pago no devolvió init_point");
      }

      console.info(`Preferencia ${result.id} creada para la orden ${order.id}`);
      return { orderId: order.id, initPoint: result.init_point };
    } catch (error) {
      console.error(
        `Error al crear la preferencia de pago de la orden ${order.id}:`,
        error,
      );
      throw new Error("Error al crear la preferencia de pago");
    }
  }
}

export const paymentService = new PaymentService();
