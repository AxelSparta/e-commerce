import type { ImageUploadSignature } from "@/services/image.service";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

/** Límite por imagen del plan gratuito de Cloudinary. */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Mensaje de error si el archivo no se puede subir, o `null` si es válido. */
export function getImageFileError(file: File) {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) {
    return `${file.name}: el formato tiene que ser JPG, PNG, WebP o AVIF`;
  }
  if (file.size > MAX_IMAGE_BYTES) return `${file.name}: supera los 10 MB`;
  return null;
}

/** Sube un archivo desde el navegador a Cloudinary y devuelve su URL https. */
export async function uploadImage(
  file: File,
  { uploadUrl, fields }: ImageUploadSignature,
  signal: AbortSignal,
): Promise<string> {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  body.append("file", file);

  const response = await fetch(uploadUrl, { method: "POST", body, signal });
  const result = await response.json();
  if (!response.ok || !result.secure_url) {
    throw new Error(
      result.error?.message ?? `Cloudinary respondió ${response.status}`,
    );
  }
  return result.secure_url;
}
