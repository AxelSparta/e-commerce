"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { productService } from "@/services/product.service";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "@/repositories/product.repository";

export async function getProductsAction(page = 1, pageSize = 10) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  return productService.getProductsAdmin(page, pageSize);
}

export async function createProductAction(data: CreateProductInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    const product = await productService.createProduct(data);
    revalidatePath("/dashboard/productos");
    return { success: true, data: product };
  } catch (error) {
    console.error("Error al crear producto:", error);
    return { success: false, error: "Error al crear el producto" };
  }
}

export async function updateProductAction(
  id: string,
  data: UpdateProductInput,
) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    const product = await productService.updateProduct(id, data);
    revalidatePath("/dashboard/productos");
    return { success: true, data: product };
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return { success: false, error: "Error al actualizar el producto" };
  }
}

export async function toggleProductAction(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("No autorizado");

  try {
    const result = await productService.toggleProductActive(id);
    revalidatePath("/dashboard/productos");
    return { success: true, data: result };
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error);
    return { success: false, error: "Error al cambiar el estado del producto" };
  }
}
