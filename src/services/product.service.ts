import {
  productRepository,
  type ProductFilters,
} from "@/repositories/product.repository";

export const productService = {
  async getProducts(filters: ProductFilters = {}) {
    return productRepository.findAll(filters);
  },

  async getProductBySlug(slug: string) {
    return productRepository.findBySlug(slug);
  },
};
