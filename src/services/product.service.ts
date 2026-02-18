import { productRepository } from "@/repositories/product.repository";

export const productService = {
  async getProductsWithImages() {
    return productRepository.findAllWithImages();
  },

  async getProductBySlug(slug: string) {
    return productRepository.findBySlug(slug);
  },
};
