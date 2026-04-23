import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export interface ProductFilters {
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  category?: string;
}

export const productRepository = {
  findAll(filters: ProductFilters = {}) {
    const { minPrice, maxPrice, search, category } = filters;

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...((minPrice !== undefined || maxPrice !== undefined) && {
        price: {
          ...(minPrice !== undefined && { gte: minPrice }),
          ...(maxPrice !== undefined && { lte: maxPrice }),
        },
      }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(category && {
        category: { name: { equals: category, mode: "insensitive" } },
      }),
    };

    return prisma.product.findMany({
      where,
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        category: true,
        variants: true,
        reviews: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        category: true,
        variants: true,
        reviews: {
          include: { user: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },
};
