"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin, toActionError } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { parseInput } from "@/lib/parse-input";
import { productSchema } from "@/lib/validations/product";
import type { z } from "zod";
import { productService } from "@/services/product.service";

type ProductInput = z.input<typeof productSchema>;

/** Los campos opcionales vacíos van como `null`: `undefined` no los borraría. */
function parseProduct(data: ProductInput) {
  const product = parseInput(productSchema, data);
  return {
    ...product,
    compareAtPrice: product.compareAtPrice ?? null,
    socket: product.socket || null,
    memoryType: product.memoryType || null,
  };
}

export async function getProductsAction(page = 1, pageSize = 10) {
  try {
    await requireAdmin();
    const products = await productService.getProductsAdmin(page, pageSize);
    return { success: true, data: products };
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return {
      success: false,
      error: toActionError(error, "Error al obtener los productos"),
    };
  }
}

export async function getProductForEditAction(id: string) {
  try {
    await requireAdmin();
    const product = await productService.getProductForAdmin(id);
    return { success: true, data: product };
  } catch (error) {
    console.error("Error al obtener producto:", error);
    return {
      success: false,
      error: toActionError(error, "Error al obtener el producto"),
    };
  }
}

export async function createProductAction(data: ProductInput) {
  try {
    await requireAdmin();
    const product = await productService.createProduct(parseProduct(data));
    revalidatePath("/dashboard/productos");
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true, data: product };
  } catch (error) {
    console.error("Error al crear producto:", error);
    return {
      success: false,
      error: toActionError(error, "Error al crear el producto"),
    };
  }
}

export async function updateProductAction(id: string, data: ProductInput) {
  try {
    await requireAdmin();
    const product = await productService.updateProduct(id, parseProduct(data));
    revalidatePath("/dashboard/productos");
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true, data: product };
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return {
      success: false,
      error: toActionError(error, "Error al actualizar el producto"),
    };
  }
}

export async function toggleProductAction(id: string) {
  try {
    await requireAdmin();
    const result = await productService.toggleProductActive(id);
    revalidatePath("/dashboard/productos");
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error);
    return {
      success: false,
      error: toActionError(error, "Error al cambiar el estado del producto"),
    };
  }
}
