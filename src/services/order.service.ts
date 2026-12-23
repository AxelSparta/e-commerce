import { orderRepository } from "@/repositories/order.repository";
import { cartRepository } from "@/repositories/cart.repository";
import { userRepository } from "@/repositories/user.repository";
import { addressRepository } from "@/repositories/address.repository";
import type { OrderStatus } from "@/generated/prisma/client";
import { getOrderItemName } from "@/lib/order-display";
import { toShippingAddress } from "@/lib/shipping-address";
import { emailService } from "@/services/email.service";
import type { OrderFindAllFilters } from "@/repositories/order.repository";

export const ORDER_CURRENCY = "ARS";

export interface PaymentConfirmation {
  paymentId: string;
  amount: number;
  currency: string;
}

export type ConfirmPaymentResult =
  | "confirmed"
  | "already_processed"
  | "amount_mismatch";

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};

export class OrderService {
  /**
   * Valida el carrito y lo guarda como la orden PENDING del usuario,
   * reutilizando la que ya tenga sin pagar (ver `upsertPendingForUser`).
   */
  async createOrderFromCart(clerkId: string, addressId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) throw new Error("User not found");

    const cart = await cartRepository.getCart(clerkId);
    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
    }

    const address = await addressRepository.findById(addressId);
    if (!address || address.userId !== user.id) {
      throw new Error("La dirección de envío no es válida");
    }

    const inactiveProducts = cart.items.filter(
      (item) => !item.product.isActive,
    );
    if (inactiveProducts.length > 0) {
      const names = inactiveProducts
        .map((item) => item.product.name)
        .join(", ");
      throw new Error(
        `Los siguientes productos ya no están disponibles: ${names}. Eliminalos del carrito para continuar.`,
      );
    }

    const invalidVariants = cart.items.filter(
      (item) => item.variant && item.variant.productId !== item.productId,
    );
    if (invalidVariants.length > 0) {
      throw new Error(
        "Hay productos con variantes inválidas en tu carrito. Eliminalos para continuar.",
      );
    }

    // Validación previa para no mandar a pagar algo sin stock. El descuento
    // real ocurre en `confirmPayment`, dentro de la transacción de la orden.
    const outOfStock = cart.items.filter(
      (item) => item.quantity > (item.variant?.stock ?? item.product.stock),
    );
    if (outOfStock.length > 0) {
      const details = outOfStock
        .map((item) => {
          const name = item.variant
            ? `${item.product.name} (${item.variant.name})`
            : item.product.name;
          const available = Math.max(
            item.variant?.stock ?? item.product.stock,
            0,
          );
          return `${name}: quedan ${available}`;
        })
        .join(", ");
      throw new Error(
        `No hay stock suficiente para: ${details}. Ajustá las cantidades para continuar.`,
      );
    }

    const totalAmount = cart.items.reduce((acc, item) => {
      const price = item.variant?.price ?? item.product.price;
      return acc + Number(price) * item.quantity;
    }, 0);

    const order = await orderRepository.upsertPendingForUser({
      userId: user.id,
      addressId,
      shippingAddress: toShippingAddress(address),
      totalAmount,
      items: cart.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId ?? undefined,
        quantity: item.quantity,
        unitPrice: item.variant?.price ?? item.product.price,
        productName: item.product.name,
        variantName: item.variant?.name,
      })),
    });

    return order;
  }

  async getOrders(clerkId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) throw new Error("User not found");

    return orderRepository.findByUserId(user.id);
  }

  async getOrderById(clerkId: string, orderId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) throw new Error("User not found");

    const order = await orderRepository.findById(orderId);
    if (!order || order.userId !== user.id) {
      throw new Error("Order not found");
    }

    return order;
  }

  async getAllOrders(filters: OrderFindAllFilters = {}) {
    return orderRepository.findAll(filters);
  }

  async updateOrderStatus(orderId: string, newStatus: OrderStatus) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new Error("Orden no encontrada");

    const allowed = VALID_TRANSITIONS[order.status];
    if (!allowed.includes(newStatus)) {
      throw new Error(
        `No se puede cambiar el estado de ${order.status} a ${newStatus}`,
      );
    }

    // Cancelar una orden pagada devuelve su stock.
    const { changed } = await orderRepository.transitionStatus(
      orderId,
      order.status,
      newStatus,
      {
        stock:
          order.status === "PAID" && newStatus === "CANCELLED"
            ? "increment"
            : undefined,
      },
    );
    if (!changed) {
      throw new Error("La orden cambió de estado mientras se actualizaba");
    }
  }

  /**
   * Confirma un pago aprobado. Es idempotente: sólo una orden PENDING pasa a
   * PAID, y sólo si monto y moneda coinciden con la orden. Los reintentos del
   * webhook sobre una orden ya procesada no vuelven a vaciar el carrito.
   *
   * El stock se descuenta en la misma transacción que el cambio a PAID. Si
   * otra compra se lo llevó entre el checkout y el pago, la orden igual queda
   * PAID (el dinero ya se cobró) y se loguea para revisión manual.
   */
  async confirmPayment(
    orderId: string,
    payment: PaymentConfirmation,
  ): Promise<ConfirmPaymentResult> {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new Error("Orden no encontrada");

    if (order.status !== "PENDING") {
      console.info(
        `Pago ${payment.paymentId} ignorado: la orden ${orderId} está en ${order.status}`,
      );
      return "already_processed";
    }

    const expectedCents = Math.round(Number(order.totalAmount) * 100);
    const paidCents = Math.round(payment.amount * 100);
    if (expectedCents !== paidCents || payment.currency !== ORDER_CURRENCY) {
      console.error(
        `Pago ${payment.paymentId} no coincide con la orden ${orderId}: ` +
          `esperado ${expectedCents / 100} ${ORDER_CURRENCY}, ` +
          `recibido ${payment.amount} ${payment.currency}`,
      );
      return "amount_mismatch";
    }

    const { changed, oversold } = await orderRepository.transitionStatus(
      orderId,
      "PENDING",
      "PAID",
      { paymentId: payment.paymentId, stock: "decrement" },
    );
    if (!changed) return "already_processed";

    if (oversold.length > 0) {
      console.error(
        `Sobreventa en la orden ${orderId} (pago ${payment.paymentId}): ` +
          `stock negativo en ${oversold.join(", ")}. Requiere revisión manual.`,
      );
      await orderRepository.setReviewNote(
        orderId,
        `Sobreventa: no alcanzó el stock de ${oversold.join(", ")}.`,
      );
    }

    if (order.user?.clerkId) {
      await cartRepository.clearCart(order.user.clerkId);
    }

    console.info(`Orden ${orderId} pagada (pago ${payment.paymentId})`);

    if (order.user?.email) {
      await emailService.sendOrderConfirmation({
        orderId,
        to: order.user.email,
        name: order.user.name,
        total: Number(order.totalAmount),
        items: order.items.map((item) => ({
          name: getOrderItemName(item),
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        })),
      });
    }
    return "confirmed";
  }

  /** Devolución parcial: la orden sigue igual, pero el admin tiene que verla. */
  async registerPartialRefund(
    orderId: string,
    paymentId: string,
    refundedAmount: number,
  ) {
    const order = await orderRepository.findById(orderId);
    if (!order || order.paymentId !== paymentId) return false;
    return orderRepository.registerRefund(
      orderId,
      refundedAmount,
      `Devolución parcial de $${refundedAmount.toLocaleString("es-AR")}.`,
    );
  }

  async markReviewed(orderId: string) {
    await orderRepository.setReviewNote(orderId, null);
  }

  async getOrderForAdmin(orderId: string) {
    return orderRepository.findById(orderId);
  }

  /**
   * Cancela una orden PAID cuyo pago fue devuelto o contracargado.
   * Si ya fue enviada, no se toca: requiere revisión manual.
   */
  async cancelRefundedPayment(orderId: string, paymentId: string) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new Error("Orden no encontrada");

    if (order.paymentId !== paymentId) {
      console.info(
        `Devolución del pago ${paymentId} ignorada: no corresponde a la orden ${orderId}`,
      );
      return false;
    }

    if (order.status === "SHIPPED") {
      console.error(
        `Pago ${paymentId} devuelto para la orden ${orderId} ya enviada: requiere revisión manual`,
      );
      await orderRepository.registerRefund(
        orderId,
        Number(order.totalAmount),
        "Mercado Pago informó la devolución o el contracargo de una orden ya enviada.",
      );
      return false;
    }

    const { changed: cancelled } = await orderRepository.transitionStatus(
      orderId,
      "PAID",
      "CANCELLED",
      { stock: "increment" },
    );
    if (cancelled) {
      console.info(
        `Orden ${orderId} cancelada por devolución del pago ${paymentId}`,
      );
    }
    return cancelled;
  }
}

export const orderService = new OrderService();
