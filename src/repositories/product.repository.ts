import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export interface ProductFilters {
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  category?: string;
}

export interface CreateProductInput {
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock: number;
  categoryId?: string;
  images?: {
    imageUrl: string;
    altText?: string;
    isMain?: boolean;
    position?: number;
  }[];
  variants?: { name: string; price?: number; stock?: number }[];
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  stock?: number;
  isActive?: boolean;
  categoryId?: string | null;
  images?: {
    imageUrl: string;
    altText?: string;
    isMain?: boolean;
    position?: number;
  }[];
  variants?: { name: string; price?: number; stock?: number }[];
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
          include: { user: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  getCount(includeInactive = false) {
    return prisma.product.count({
      where: includeInactive ? {} : { isActive: true },
    });
  },

  findBySlug(slug: string) {
    return prisma.product.findFirst({
      where: { slug, isActive: true },
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        category: true,
        variants: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        category: true,
        variants: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  findAllAdmin(page = 1, pageSize = 10) {
    const skip = (page - 1) * pageSize;
    return Promise.all([
      prisma.product.findMany({
        skip,
        take: pageSize,
        include: {
          images: {
            where: { isMain: true },
            take: 1,
          },
          category: { select: { name: true } },
          _count: { select: { variants: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count(),
    ]);
  },

  create(data: CreateProductInput) {
    const { images, variants, ...productData } = data;
    return prisma.product.create({
      data: {
        ...productData,
        price: productData.price,
        images: images?.length ? { create: images } : undefined,
        variants: variants?.length ? { create: variants } : undefined,
      },
      include: {
        images: { orderBy: { position: "asc" } },
        category: true,
        variants: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  update(id: string, data: UpdateProductInput) {
    const { images, variants, ...productData } = data;
    return prisma.product.update({
      where: { id },
      data: {
        ...productData,
        price: productData.price,
        ...(images !== undefined && {
          images: {
            deleteMany: {},
            create: images,
          },
        }),
        ...(variants !== undefined && {
          variants: {
            deleteMany: {},
            create: variants,
          },
        }),
      },
      include: {
        images: { orderBy: { position: "asc" } },
        category: true,
        variants: true,
        reviews: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  /**
   * Datos mínimos para validar una línea de carrito. Si se pasa `variantId`,
   * sólo devuelve la variante si pertenece al producto.
   */
  findForCart(id: string, variantId?: string) {
    return prisma.product.findUnique({
      where: { id },
      select: {
        name: true,
        isActive: true,
        stock: true,
        variants: {
          where: { id: variantId ?? "" },
          select: { id: true, name: true, stock: true },
        },
      },
    });
  },

  async isActive(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      select: { isActive: true },
    });
    return product?.isActive ?? false;
  },

  async toggleActive(id: string) {
    const current = await prisma.product.findUniqueOrThrow({
      where: { id },
      select: { isActive: true },
    });
    return prisma.product.update({
      where: { id },
      data: { isActive: !current.isActive },
      select: { isActive: true },
    });
  },
};
