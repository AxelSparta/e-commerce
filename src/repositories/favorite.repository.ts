import { prisma } from "@/lib/prisma";

export const favoriteRepository = {
  async exists(userId: string, productId: string) {
    return (await prisma.favorite.count({ where: { userId, productId } })) > 0;
  },

  /** `upsert`/`deleteMany`: repetir la operación no falla. */
  add(userId: string, productId: string) {
    return prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
  },

  remove(userId: string, productId: string) {
    return prisma.favorite.deleteMany({ where: { userId, productId } });
  },

  findProducts(userId: string) {
    return prisma.favorite.findMany({
      where: { userId, product: { isActive: true } },
      orderBy: { createdAt: "desc" },
      select: {
        product: {
          include: {
            images: { orderBy: { position: "asc" } },
            category: true,
            variants: true,
            reviews: {
              where: { isHidden: false },
              include: { user: { select: { name: true } } },
            },
          },
        },
      },
    });
  },
};
