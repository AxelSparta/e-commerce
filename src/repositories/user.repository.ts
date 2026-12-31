import { prisma } from "@/lib/prisma";
import type { Prisma, Role } from "@/generated/prisma/client";

export interface PaginatedUsers {
  users: Array<{
    id: string;
    clerkId: string;
    email: string;
    name: string | null;
    role: "USER" | "ADMIN";
    createdAt: Date;
    _count: { orders: number; addresses: number; reviews: number };
  }>;
  total: number;
  page: number;
  totalPages: number;
}

export class UserRepository {
  async findAll(
    page = 1,
    pageSize = 10,
    search?: string,
  ): Promise<PaginatedUsers> {
    const skip = (page - 1) * pageSize;
    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { orders: true, addresses: true, reviews: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, totalPages: Math.ceil(total / pageSize) };
  }

  async findByClerkId(clerkId: string) {
    return prisma.user.findUnique({
      where: { clerkId },
    });
  }

  async getProfile(clerkId: string) {
    return prisma.user.findUnique({
      where: { clerkId },
      include: { addresses: true },
    });
  }

  async create(data: {
    clerkId: string;
    email: string;
    name?: string;
    role?: Role;
  }) {
    return prisma.user.create({
      data,
    });
  }

  async update(
    clerkId: string,
    data: { email?: string; name?: string; role?: Role },
  ) {
    return prisma.user.update({
      where: { clerkId },
      data,
    });
  }

  async getCount() {
    return prisma.user.count();
  }

  async delete(clerkId: string) {
    return prisma.user.delete({
      where: { clerkId },
    });
  }
}

export const userRepository = new UserRepository();
