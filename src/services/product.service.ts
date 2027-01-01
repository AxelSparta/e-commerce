import {
  productRepository,
  type CreateProductInput,
  type ProductFilters,
  type ProductSort,
  type UpdateProductInput,
} from "@/repositories/product.repository";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { BusinessError } from "@/lib/errors";
import {
  PC_BUILDER_STEPS,
  type PcBuilderSlug,
  type PcPart,
} from "@/lib/pc-builder";
import { imageService } from "@/services/image.service";

export function serializeProduct(
  product: Awaited<ReturnType<typeof productRepository.findAll>>[0][number],
) {
  return {
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice
      ? Number(product.compareAtPrice)
      : null,
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price ? Number(v.price) : null,
    })),
  };
}

/**
 * Garantiza exactamente una imagen principal: la primera marcada con
 * `isMain`, o la primera de la lista si ninguna lo está. Sin esto el producto
 * queda "Sin imagen" en el admin, que sólo lee la principal.
 */
function normalizeImages<T extends { isMain?: boolean }>(images?: T[]) {
  if (!images) return images;
  const mainIndex = Math.max(
    images.findIndex((img) => img.isMain),
    0,
  );
  return images.map((img, i) => ({ ...img, isMain: i === mainIndex }));
}

/** El formulario también lo valida, pero las acciones reciben datos directos. */
function assertCompareAtPrice(price?: number, compareAtPrice?: number | null) {
  if (compareAtPrice == null || price === undefined) return;
  if (!(compareAtPrice > price)) {
    throw new BusinessError(
      "El precio anterior tiene que ser mayor que el precio actual",
    );
  }
}

export const productService = {
  async getProducts(
    filters: ProductFilters = {},
    options: { page?: number; pageSize?: number; sort?: ProductSort } = {},
  ) {
    "use cache";
    cacheLife("minutes");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const [products, total] = await productRepository.findAll(filters, options);
    return {
      products: products.map(serializeProduct),
      total,
      totalPages: Math.ceil(total / (options.pageSize ?? 24)),
    };
  },

  /**
   * Hardware de PC para la home: toma los mejores de cada categoría de "Armá
   * tu PC" y los intercala, así ninguna categoría acapara la grilla.
   */
  async getFeaturedProducts(limit = 10) {
    "use cache";
    cacheLife("minutes");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const perCategory = Math.ceil(limit / PC_BUILDER_STEPS.length);
    const groups = await Promise.all(
      PC_BUILDER_STEPS.map((step) =>
        productRepository.findTopByCategory(step.slug, perCategory),
      ),
    );
    return Array.from({ length: perCategory }, (_, i) =>
      groups.flatMap((group) => group.slice(i, i + 1)),
    )
      .flat()
      .slice(0, limit)
      .map(serializeProduct);
  },

  async getProductSlugs() {
    "use cache";
    cacheLife("hours");
    cacheTag(CACHE_TAGS.PRODUCTS);
    return productRepository.findSlugs();
  },

  /** Componentes de "Armá tu PC" agrupados por slug de categoría. */
  async getPcParts() {
    "use cache";
    cacheLife("minutes");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const parts = await productRepository.findParts(
      PC_BUILDER_STEPS.map((step) => step.slug),
    );
    const bySlug: Partial<Record<PcBuilderSlug, PcPart[]>> = {};
    for (const { category, images, price, ...part } of parts) {
      const slug = category?.slug as PcBuilderSlug;
      bySlug[slug] ??= [];
      bySlug[slug].push({
        ...part,
        price: Number(price),
        imageUrl: images[0]?.imageUrl ?? null,
      });
    }
    return bySlug;
  },

  async getProductBySlug(slug: string) {
    "use cache";
    cacheLife("hours");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const product = await productRepository.findBySlug(slug);
    if (!product) return null;
    return serializeProduct(product);
  },

  async getProductById(id: string) {
    "use cache";
    cacheLife("minutes");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const product = await productRepository.findById(id);
    if (!product) return null;
    return serializeProduct(product);
  },

  /** Producto completo y sin caché, para precargar el formulario de edición. */
  async getProductForAdmin(id: string) {
    const product = await productRepository.findById(id);
    if (!product) throw new BusinessError("El producto no existe");
    return serializeProduct(product);
  },

  async createProduct(data: CreateProductInput) {
    assertCompareAtPrice(data.price, data.compareAtPrice);
    const product = await productRepository.create({
      ...data,
      // El formulario manda "" para "Sin categoría": no es un id válido.
      categoryId: data.categoryId || undefined,
      images: normalizeImages(data.images),
    });
    return serializeProduct(product);
  },

  async updateProduct(id: string, data: UpdateProductInput) {
    assertCompareAtPrice(data.price, data.compareAtPrice);
    const previousUrls = data.images
      ? await productRepository.findImageUrls(id)
      : [];
    const product = await productRepository.update(id, {
      ...data,
      // "" (Sin categoría) desvincula; `undefined` deja la categoría como está.
      ...(data.categoryId !== undefined && {
        categoryId: data.categoryId || null,
      }),
      images: normalizeImages(data.images),
    });
    if (previousUrls.length > 0) {
      const used = await productRepository.findUsedImageUrls(previousUrls);
      await imageService.deleteImages(
        previousUrls.filter((url) => !used.has(url)),
      );
    }
    return serializeProduct(product);
  },

  async toggleProductActive(id: string) {
    return productRepository.toggleActive(id);
  },

  async getProductsAdmin(page = 1, pageSize = 10, search?: string) {
    const [products, total] = await productRepository.findAllAdmin(
      page,
      pageSize,
      search,
    );
    return {
      products: products.map((p) => ({
        ...p,
        price: Number(p.price),
        compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },
};
