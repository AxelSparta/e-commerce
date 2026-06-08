import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@/generated/prisma/client";
import type { Prisma } from "@/generated/prisma/client";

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
}

export const orderRepository = new OrderRepository();
