import { categoryRepository } from "@/repositories/category.repository";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/repositories/category.repository";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { BusinessError } from "@/lib/errors";

export const categoryService = {
  async getCategories() {
    "use cache";
    cacheLife("hours");
    cacheTag(CACHE_TAGS.CATEGORIES);
    return categoryRepository.findAll();
  },

  async getCategoryBySlug(slug: string) {
    "use cache";
    cacheLife("hours");
    cacheTag(CACHE_TAGS.CATEGORIES);
    return categoryRepository.findBySlug(slug);
  },

  async getCategoryById(id: string) {
    return categoryRepository.findById(id);
  },

  async createCategory(data: CreateCategoryInput) {
    return categoryRepository.create(data);
  },

  async updateCategory(id: string, data: UpdateCategoryInput) {
    if (data.parentId) {
      // Subir desde el nuevo padre hasta la raíz: si aparece la propia
      // categoría, el cambio formaría un ciclo (padre de sí misma o hija de
      // un descendiente). El tope evita un loop si la DB ya tuviera uno.
      let ancestorId: string | null = data.parentId;
      for (let depth = 0; ancestorId && depth < 100; depth++) {
        if (ancestorId === id) {
          throw new BusinessError(
            "Una categoría no puede ser subcategoría de sí misma ni de una de sus subcategorías",
          );
        }
        ancestorId = await categoryRepository.findParentId(ancestorId);
      }
    }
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
