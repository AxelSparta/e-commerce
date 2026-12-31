"use server";

import { requireAdmin, toActionError } from "@/lib/auth";
import { imageService } from "@/services/image.service";

export async function createImageUploadSignatureAction() {
  try {
    await requireAdmin();
    return { success: true, data: imageService.createUploadSignature() };
  } catch (error) {
    console.error("Error al firmar la subida de imagen:", error);
    return {
      success: false,
      error: toActionError(error, "Error al preparar la subida de la imagen"),
    };
  }
}
