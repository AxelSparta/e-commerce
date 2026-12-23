"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { toActionError } from "@/lib/auth";
import { favoriteService } from "@/services/favorite.service";

export async function getIsFavoriteAction(productId: string) {
  const { userId } = await auth();
  if (!userId) return false;
  try {
    return await favoriteService.isFavorite(userId, productId);
  } catch (error) {
    console.error("Error al leer el favorito:", error);
    return false;
  }
}

export async function setFavoriteAction(productId: string, favorite: boolean) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false, error: "Iniciá sesión para guardar favoritos" };
  }
  try {
    await favoriteService.setFavorite(userId, productId, favorite);
    revalidatePath("/profile/favorites");
    return { success: true };
  } catch (error) {
    console.error("Error al guardar el favorito:", error);
    return {
      success: false,
      error: toActionError(error, "No se pudo guardar el favorito"),
    };
  }
}
