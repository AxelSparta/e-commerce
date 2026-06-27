import { categoryRepository } from "@/repositories/category.repository";
import { cacheLife } from "next/cache";

export const categoryService = {
  async getCategories() {
    "use cache";
    cacheLife("hours");
    return categoryRepository.findAll();
  },

  async getCategoryBySlug(slug: string) {
    "use cache";
    cacheLife("hours");
    return categoryRepository.findBySlug(slug);
  },
};
