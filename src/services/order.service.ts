import { orderRepository } from "@/repositories/order.repository";
import { cartRepository } from "@/repositories/cart.repository";
import { userRepository } from "@/repositories/user.repository";
import type { OrderStatus } from "@/generated/prisma/client";
import type { OrderFindAllFilters } from "@/repositories/order.repository";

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

  async confirmPayment(orderId: string, paymentId: string) {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new Error("Order not found");

    // Update status to PAID
    const updatedOrder = await orderRepository.updateStatus(
      orderId,
      "PAID",
      paymentId,
    );

    // Clear cart if the user exists (it should)
    if (order.user?.clerkId) {
      await cartRepository.clearCart(order.user.clerkId);
    }

    return updatedOrder;
  }
}

export const orderService = new OrderService();
