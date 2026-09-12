"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { categoryService } from "@/services/category.service";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/repositories/category.repository";

export async function getCategoriesAction() {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  return categoryService.getCategories();
}

export async function createCategoryAction(data: CreateCategoryInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    const category = await categoryService.createCategory(data);
    revalidatePath("/dashboard/categorias");
    return { success: true, data: category };
  } catch (error) {
    console.error("Error al crear categoría:", error);
    return { success: false, error: "Error al crear la categoría" };
  }
}

export async function updateCategoryAction(
  id: string,
  data: UpdateCategoryInput,
) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    const category = await categoryService.updateCategory(id, data);
    revalidatePath("/dashboard/categorias");
    return { success: true, data: category };
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    return { success: false, error: "Error al actualizar la categoría" };
  }
}

export async function deleteCategoryAction(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    await categoryService.deleteCategory(id);
    revalidatePath("/dashboard/categorias");
    return { success: true };
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    return { success: false, error: (error as Error).message };
  }
}
