import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@/generated/prisma/client";
import type { Prisma } from "@/generated/prisma/client";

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
  page?: number;
  pageSize?: number;
}

export interface PaginatedOrders {
  orders: Array<{
    id: string;
    status: OrderStatus;
    totalAmount: Prisma.Decimal;
    paymentId: string | null;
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
  totalAmount: Prisma.Decimal | number;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
    unitPrice: Prisma.Decimal | number;
  }[];
}

export class OrderRepository {
  async create(data: CreateOrderInput) {
    return prisma.order.create({
      data: {
        userId: data.userId,
        addressId: data.addressId,
        totalAmount: data.totalAmount,
        status: "PENDING",
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: OrderStatus, paymentId?: string) {
    return prisma.order.update({
      where: { id },
      data: {
        status,
        paymentId,
      },
    });
  }

  /**
   * Cambia el estado sólo si la orden sigue en `from`. Al ser un único
   * UPDATE condicional, dos webhooks concurrentes no pueden aplicar la misma
   * transición dos veces. Devuelve `true` si esta llamada hizo el cambio.
   */
  async transitionStatus(
    id: string,
    from: OrderStatus,
    to: OrderStatus,
    paymentId?: string,
  ) {
    const { count } = await prisma.order.updateMany({
      where: { id, status: from },
      data: { status: to, paymentId },
    });
    return count > 0;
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
    const { status, page = 1, pageSize = 10 } = filters;
    const skip = (page - 1) * pageSize;

    const where = status ? { status } : {};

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
