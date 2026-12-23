"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin, toActionError } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { parseInput } from "@/lib/parse-input";
import { type ReviewInput, reviewSchema } from "@/lib/validations/review";
import { reviewService } from "@/services/review.service";

export async function getReviewStateAction(productId: string) {
  const { userId } = await auth();
  if (!userId) return { canReview: false, review: null };
  try {
    return await reviewService.getOwnState(userId, productId);
  } catch (error) {
    console.error("Error al leer la reseña:", error);
    return { canReview: false, review: null };
  }
}

export async function saveReviewAction(input: ReviewInput) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Iniciá sesión para opinar" };
  try {
    await reviewService.saveReview(userId, parseInput(reviewSchema, input));
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true };
  } catch (error) {
    console.error("Error al guardar la reseña:", error);
    return {
      success: false,
      error: toActionError(error, "No se pudo guardar la reseña"),
    };
  }
}

export async function setReviewHiddenAction(id: string, isHidden: boolean) {
  try {
    await requireAdmin();
    await reviewService.setHidden(id, isHidden);
    revalidatePath("/dashboard/resenas");
    updateTag(CACHE_TAGS.PRODUCTS);
    return { success: true };
  } catch (error) {
    console.error("Error al moderar la reseña:", error);
    return {
      success: false,
      error: toActionError(error, "No se pudo actualizar la reseña"),
    };
  }
}
