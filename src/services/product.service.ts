import {
  productRepository,
  type ProductFilters,
} from "@/repositories/product.repository";
import { cacheLife } from "next/cache";

export const productService = {
  async getProducts(filters: ProductFilters = {}) {
    "use cache";
    cacheLife("minutes");
    const products = await productRepository.findAll(filters);

    return products.map((product) => ({
      ...product,
      price: Number(product.price),
      variants: product.variants.map((v) => ({
        ...v,
        price: v.price ? Number(v.price) : null,
      })),
    }));
  },

  async getProductBySlug(slug: string) {
    "use cache";
    cacheLife("hours");
    const product = await productRepository.findBySlug(slug);
    if (!product) return null;

    return {
      ...product,
      price: Number(product.price),
      variants: product.variants.map((v) => ({
        ...v,
        price: v.price ? Number(v.price) : null,
      })),
    };
  },
};
