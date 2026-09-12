import { categoryRepository } from "@/repositories/category.repository";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/repositories/category.repository";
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

  async getCategoryById(id: string) {
    return categoryRepository.findById(id);
  },

  async createCategory(data: CreateCategoryInput) {
    return categoryRepository.create(data);
  },

  async updateCategory(id: string, data: UpdateCategoryInput) {
    return categoryRepository.update(id, data);
  },

  async deleteCategory(id: string) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new Error("Categoría no encontrada");
    if (category.children.length > 0) {
      throw new Error("No se puede eliminar una categoría con subcategorías");
    }
    return categoryRepository.delete(id);
  },
};
