import {
  productRepository,
  type CreateProductInput,
  type ProductFilters,
  type UpdateProductInput,
} from "@/repositories/product.repository";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { BusinessError } from "@/lib/errors";

function serializeProduct(
  product: Awaited<ReturnType<typeof productRepository.findAll>>[number],
) {
  return {
    ...product,
    price: Number(product.price),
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

export const productService = {
  async getProducts(filters: ProductFilters = {}) {
    "use cache";
    cacheLife("minutes");
    cacheTag(CACHE_TAGS.PRODUCTS, CACHE_TAGS.CATEGORIES);
    const products = await productRepository.findAll(filters);
    return products.map(serializeProduct);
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
    const product = await productRepository.create({
      ...data,
      // El formulario manda "" para "Sin categoría": no es un id válido.
      categoryId: data.categoryId || undefined,
      images: normalizeImages(data.images),
    });
    return serializeProduct(product);
  },

  async updateProduct(id: string, data: UpdateProductInput) {
    const product = await productRepository.update(id, {
      ...data,
      // "" (Sin categoría) desvincula; `undefined` deja la categoría como está.
      ...(data.categoryId !== undefined && {
        categoryId: data.categoryId || null,
      }),
      images: normalizeImages(data.images),
    });
    return serializeProduct(product);
  },

  async toggleProductActive(id: string) {
    return productRepository.toggleActive(id);
  },

  async getProductsAdmin(page = 1, pageSize = 10) {
    const [products, total] = await productRepository.findAllAdmin(
      page,
      pageSize,
    );
    return {
      products: products.map((p) => ({
        ...p,
        price: Number(p.price),
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },
};
