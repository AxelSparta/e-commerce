import {
  productRepository,
  type CreateProductInput,
  type ProductFilters,
  type UpdateProductInput,
} from "@/repositories/product.repository";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";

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

  async createProduct(data: CreateProductInput) {
    const product = await productRepository.create(data);
    return serializeProduct(product);
  },

  async updateProduct(id: string, data: UpdateProductInput) {
    const product = await productRepository.update(id, data);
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
