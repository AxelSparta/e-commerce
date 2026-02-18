import { prisma } from "@/lib/prisma";

export const productRepository = {
  findAllWithImages() {
    return prisma.product.findMany({
      include: { images: true },
    });
  },

  findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: { images: true },
    });
  },
};
