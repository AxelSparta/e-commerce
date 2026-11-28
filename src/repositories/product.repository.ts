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
  variants?: VariantInput[];
}

export interface VariantInput {
  /** Presente en variantes ya guardadas. */
  id?: string;
  name: string;
  price?: number;
  stock?: number;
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
  variants?: VariantInput[];
}

type TransactionClient = Prisma.TransactionClient;

/**
 * Deja las variantes del producto iguales a `variants`:
 * - con `id`: se actualizan (conservan su `id` y sus referencias);
 * - sin `id`: se crean;
 * - las que ya no están: se borran. Antes se quitan las líneas de carrito que
 *   las usan; si no, `SetNull` las convertiría en "producto sin variante" con
 *   otro precio y stock, y podría chocar con el único de `CartItem`. Los
 *   `OrderItem` quedan con `variantId = NULL` (historial).
 */
async function syncVariants(
  tx: TransactionClient,
  productId: string,
  variants: VariantInput[],
) {
  const existing = await tx.productVariant.findMany({
    where: { productId },
    select: { id: true },
  });
  const existingIds = new Set(existing.map((v) => v.id));

  const keptIds = new Set(variants.flatMap((v) => (v.id ? [v.id] : [])));
  const foreign = [...keptIds].filter((vid) => !existingIds.has(vid));
  if (foreign.length > 0) {
    throw new Error(
      `Variantes que no pertenecen al producto ${productId}: ${foreign.join(", ")}`,
    );
  }

  const removedIds = [...existingIds].filter((vid) => !keptIds.has(vid));
  if (removedIds.length > 0) {
    await tx.cartItem.deleteMany({ where: { variantId: { in: removedIds } } });
    await tx.productVariant.deleteMany({ where: { id: { in: removedIds } } });
  }

  for (const { id, name, price, stock } of variants) {
    if (!id) continue;
    await tx.productVariant.update({
      where: { id },
      data: { name, price: price ?? null, stock: stock ?? 0 },
    });
  }

  const created = variants.filter((v) => !v.id);
  if (created.length > 0) {
    await tx.productVariant.createMany({
      data: created.map(({ name, price, stock }) => ({
        productId,
        name,
        price,
        stock,
      })),
    });
  }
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
        // Un producto nuevo no tiene variantes guardadas: se ignora cualquier `id`.
        variants: variants?.length
          ? {
              create: variants.map(({ name, price, stock }) => ({
                name,
                price,
                stock,
              })),
            }
          : undefined,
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
   * Las imágenes se reemplazan enteras (nada las referencia). Las variantes,
   * en cambio, se sincronizan por `id` porque `CartItem` y `OrderItem` las
   * referencian: recrearlas cambiaba sus `id` y esas filas perdían la variante.
   */
  update(id: string, data: UpdateProductInput) {
    const { images, variants, ...productData } = data;
    return prisma.$transaction(async (tx) => {
      await tx.product.update({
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
        },
      });

      if (variants !== undefined) {
        await syncVariants(tx, id, variants);
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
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
