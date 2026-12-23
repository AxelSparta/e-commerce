import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@/generated/prisma/client";
import type { Prisma } from "@/generated/prisma/client";
import type { ShippingAddress } from "@/lib/shipping-address";

export interface OrderMetrics {
  totalOrders: number;
  ordersByStatus: { status: OrderStatus; count: number }[];
  totalRevenue: number;
  ordersToday: number;
  recentOrders: Array<{
    id: string;
    status: OrderStatus;
    totalAmount: Prisma.Decimal;
    createdAt: Date;
    user: { name: string | null; email: string } | null;
    items: Array<{
      product: { name: string } | null;
    }>;
  }>;
}

export interface OrderFindAllFilters {
  status?: OrderStatus;
  /** Número de pedido (inicio del id), nombre o email del cliente. */
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedOrders {
  orders: Array<{
    id: string;
    status: OrderStatus;
    totalAmount: Prisma.Decimal;
    paymentId: string | null;
    reviewNote: string | null;
    shippingAddress: Prisma.JsonValue;
    createdAt: Date;
    user: { name: string | null; email: string } | null;
    items: Array<{
      id: string;
      quantity: number;
      unitPrice: Prisma.Decimal;
      product: { name: string } | null;
    }>;
  }>;
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateOrderInput {
  userId: string;
  addressId: string;
  shippingAddress: ShippingAddress;
  totalAmount: Prisma.Decimal | number;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
    unitPrice: Prisma.Decimal | number;
    productName: string;
    variantName?: string;
  }[];
}

export interface TransitionResult {
  /** `true` si esta llamada hizo el cambio de estado. */
  changed: boolean;
  /** Items que quedaron con stock negativo tras descontar. */
  oversold: string[];
}

export class OrderRepository {
  /**
   * Guarda el carrito como la orden pendiente del usuario. Si ya tiene una
   * orden PENDING sin pago registrado, la reutiliza reemplazando dirección,
   * total e items; si no, crea una nueva. Así cada intento de checkout no
   * deja una orden PENDING abandonada.
   *
   * El UPDATE condicional (`status: PENDING, paymentId: null`) evita pisar
   * una orden que un webhook acaba de pasar a PAID en paralelo.
   */
  async upsertPendingForUser(data: CreateOrderInput) {
    const include = {
      items: { include: { product: true, variant: true } },
    } as const;
    const items = data.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      productName: item.productName,
      variantName: item.variantName,
    }));

    return prisma.$transaction(async (tx) => {
      const pending = await tx.order.findFirst({
        where: { userId: data.userId, status: "PENDING", paymentId: null },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });

      if (pending) {
        const { count } = await tx.order.updateMany({
          where: { id: pending.id, status: "PENDING", paymentId: null },
          data: {
            addressId: data.addressId,
            shippingAddress: { ...data.shippingAddress },
            totalAmount: data.totalAmount,
            createdAt: new Date(),
          },
        });
        if (count === 1) {
          await tx.orderItem.deleteMany({ where: { orderId: pending.id } });
          await tx.orderItem.createMany({
            data: items.map((item) => ({ ...item, orderId: pending.id })),
          });
          return tx.order.findUniqueOrThrow({
            where: { id: pending.id },
            include,
          });
        }
      }

      return tx.order.create({
        data: {
          userId: data.userId,
          addressId: data.addressId,
          shippingAddress: { ...data.shippingAddress },
          totalAmount: data.totalAmount,
          status: "PENDING",
          items: { create: items },
        },
        include,
      });
    });
  }

  /**
   * Cambia el estado sólo si la orden sigue en `from`. Al ser un UPDATE
   * condicional dentro de una transacción, dos webhooks concurrentes no pueden
   * aplicar la misma transición (ni mover el stock) dos veces.
   *
   * Con `stock`, en la misma transacción descuenta (`decrement`) o devuelve
   * (`increment`) el stock de cada item: de la variante si la tiene, si no del
   * producto. `oversold` lista los items que quedaron con stock negativo.
   */
  async transitionStatus(
    id: string,
    from: OrderStatus,
    to: OrderStatus,
    options: { paymentId?: string; stock?: "decrement" | "increment" } = {},
  ): Promise<TransitionResult> {
    const { paymentId, stock } = options;

    return prisma.$transaction(async (tx) => {
      const { count } = await tx.order.updateMany({
        where: { id, status: from },
        data: { status: to, paymentId },
      });
      if (count === 0) return { changed: false, oversold: [] };
      if (!stock) return { changed: true, oversold: [] };

      const items = await tx.orderItem.findMany({
        where: { orderId: id },
        select: { productId: true, variantId: true, quantity: true },
      });

      const oversold: string[] = [];
      for (const item of items) {
        const change = { stock: { [stock]: item.quantity } };

        if (item.variantId) {
          const variant = await tx.productVariant.update({
            where: { id: item.variantId },
            data: change,
            select: {
              stock: true,
              name: true,
              product: { select: { name: true } },
            },
          });
          if (variant.stock < 0) {
            oversold.push(`${variant.product.name} (${variant.name})`);
          }
        } else if (item.productId) {
          const product = await tx.product.update({
            where: { id: item.productId },
            data: change,
            select: { stock: true, name: true },
          });
          if (product.stock < 0) oversold.push(product.name);
        }
      }

      return { changed: true, oversold };
    });
  }

  async findByUserId(userId: string) {
    return prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
            variant: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
            variant: true,
          },
        },
        user: true,
      },
    });
  }

  async findAll(filters: OrderFindAllFilters = {}): Promise<PaginatedOrders> {
    const { status, search, page = 1, pageSize = 10 } = filters;
    const skip = (page - 1) * pageSize;

    const where: Prisma.OrderWhereInput = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { id: { startsWith: search.replace(/^#/, "").toLowerCase() } },
          { user: { name: { contains: search, mode: "insensitive" } } },
          { user: { email: { contains: search, mode: "insensitive" } } },
        ],
      }),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
          items: {
            include: { product: { select: { name: true } } },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      total,
      page,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /** Si el usuario tiene una orden pagada o enviada con ese producto. */
  async hasPurchased(userId: string, productId: string) {
    const count = await prisma.orderItem.count({
      where: {
        productId,
        order: { userId, status: { in: ["PAID", "SHIPPED"] } },
      },
    });
    return count > 0;
  }

  /**
   * Registra lo devuelto y deja el aviso para el admin. Sólo si el monto
   * cambió: un reintento del webhook no reabre un aviso ya revisado.
   */
  async registerRefund(id: string, refundedAmount: number, note: string) {
    const { count } = await prisma.order.updateMany({
      where: {
        id,
        OR: [
          { refundedAmount: null },
          { refundedAmount: { not: refundedAmount } },
        ],
      },
      data: { refundedAmount, reviewNote: note },
    });
    return count > 0;
  }

  async setReviewNote(id: string, reviewNote: string | null) {
    await prisma.order.updateMany({ where: { id }, data: { reviewNote } });
  }

  async getMetrics(): Promise<OrderMetrics> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [ordersByStatus, revenueAgg, ordersToday, totalOrders, recentOrders] =
      await prisma.$transaction(async (tx) => {
        const statusGroup = await tx.order.groupBy({
          by: ["status"],
          _count: true,
        });
        const revenue = await tx.order.aggregate({
          where: { status: { in: ["PAID", "SHIPPED"] } },
          _sum: { totalAmount: true },
        });
        const todayCount = await tx.order.count({
          where: { createdAt: { gte: today } },
        });
        const total = await tx.order.count();
        const recent = await tx.order.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true, email: true } },
            items: {
              take: 1,
              include: { product: { select: { name: true } } },
            },
          },
        });

        return [statusGroup, revenue, todayCount, total, recent] as const;
      });

    return {
      totalOrders,
      ordersByStatus: ordersByStatus.map((g) => ({
        status: g.status,
        count: g._count,
      })),
      totalRevenue: Number(revenueAgg._sum.totalAmount ?? 0),
      ordersToday,
      recentOrders,
    };
  }
}

export const orderRepository = new OrderRepository();
