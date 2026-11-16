import { orderRepository } from "@/repositories/order.repository";
import { cartRepository } from "@/repositories/cart.repository";
import { userRepository } from "@/repositories/user.repository";
import type { OrderStatus } from "@/generated/prisma/client";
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
  async createOrderFromCart(clerkId: string, addressId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) throw new Error("User not found");

    const cart = await cartRepository.getCart(clerkId);
    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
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

    const totalAmount = cart.items.reduce((acc, item) => {
      const price = item.variant?.price ?? item.product.price;
      return acc + Number(price) * item.quantity;
    }, 0);

    const order = await orderRepository.create({
      userId: user.id,
      addressId,
      totalAmount,
      items: cart.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId ?? undefined,
        quantity: item.quantity,
        unitPrice: item.variant?.price ?? item.product.price,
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

    return orderRepository.updateStatus(orderId, newStatus);
  }

  /**
   * Confirma un pago aprobado. Es idempotente: sólo una orden PENDING pasa a
   * PAID, y sólo si monto y moneda coinciden con la orden. Los reintentos del
   * webhook sobre una orden ya procesada no vuelven a vaciar el carrito.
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

    const confirmed = await orderRepository.transitionStatus(
      orderId,
      "PENDING",
      "PAID",
      payment.paymentId,
    );
    if (!confirmed) return "already_processed";

    if (order.user?.clerkId) {
      await cartRepository.clearCart(order.user.clerkId);
    }

    console.info(`Orden ${orderId} pagada (pago ${payment.paymentId})`);
    return "confirmed";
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
      return false;
    }

    const cancelled = await orderRepository.transitionStatus(
      orderId,
      "PAID",
      "CANCELLED",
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
