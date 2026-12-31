"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin, toActionError } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { parseInput } from "@/lib/parse-input";
import { categorySchema } from "@/lib/validations/category";
import { categoryService } from "@/services/category.service";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/repositories/category.repository";

export async function getCategoriesAction() {
  try {
    await requireAdmin();
    const categories = await categoryService.getCategories();
    return { success: true, data: categories };
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    return {
      success: false,
      error: toActionError(error, "Error al obtener las categorías"),
    };
  }
}

export async function createCategoryAction(data: CreateCategoryInput) {
  try {
    await requireAdmin();
    const category = await categoryService.createCategory(
      parseInput(categorySchema, data),
    );
    revalidatePath("/dashboard/categorias");
    updateTag(CACHE_TAGS.CATEGORIES);
    return { success: true, data: category };
  } catch (error) {
    console.error("Error al crear categoría:", error);
    return {
      success: false,
      error: toActionError(error, "Error al crear la categoría"),
    };
  }
}

export async function updateCategoryAction(
  id: string,
  data: UpdateCategoryInput,
) {
  try {
    await requireAdmin();
    const category = await categoryService.updateCategory(
      id,
      parseInput(categorySchema.partial(), data),
    );
    revalidatePath("/dashboard/categorias");
    updateTag(CACHE_TAGS.CATEGORIES);
    return { success: true, data: category };
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    return {
      success: false,
      error: toActionError(error, "Error al actualizar la categoría"),
    };
  }
}

export async function deleteCategoryAction(id: string) {
  try {
    await requireAdmin();
    await categoryService.deleteCategory(id);
    revalidatePath("/dashboard/categorias");
    updateTag(CACHE_TAGS.CATEGORIES);
    return { success: true };
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    return { success: false, error: toActionError(error) };
  }
}
