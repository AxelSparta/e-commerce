import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/client";

export class UserRepository {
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
