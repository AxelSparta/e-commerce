import { prisma } from "@/lib/prisma";
import type { ReviewInput } from "@/lib/validations/review";

export const reviewRepository = {
  findOwn(userId: string, productId: string) {
    return prisma.review.findUnique({
      where: { userId_productId: { userId, productId } },
      select: { rating: true, comment: true, isHidden: true },
    });
  },

  /** Una reseña por usuario y producto: volver a enviarla la edita. */
  upsert(userId: string, { productId, rating, comment }: ReviewInput) {
    const data = { rating, comment: comment || null };
    return prisma.review.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId, ...data },
      update: data,
    });
  },

  async findAll(page = 1, pageSize = 10) {
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
          product: { select: { name: true, slug: true } },
        },
      }),
      prisma.review.count(),
    ]);
    return { reviews, total, page, totalPages: Math.ceil(total / pageSize) };
  },

  setHidden(id: string, isHidden: boolean) {
    return prisma.review.update({ where: { id }, data: { isHidden } });
  },
};
