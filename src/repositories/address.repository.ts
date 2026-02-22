import type { Address } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export class AddressRepository {
  async create(
    userId: string,
    data: Omit<Address, "id" | "userId" | "createdAt">,
  ) {
    return prisma.address.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  async update(
    id: string,
    data: Partial<Omit<Address, "id" | "userId" | "createdAt">>,
  ) {
    return prisma.address.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.address.delete({
      where: { id },
    });
  }

  async findByUserId(userId: string) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.address.findUnique({
      where: { id },
    });
  }
}

export const addressRepository = new AddressRepository();
