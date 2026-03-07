import { categoryRepository } from "@/repositories/category.repository";

export const categoryService = {
  async getCategories() {
    return categoryRepository.findAll();
  },
};
