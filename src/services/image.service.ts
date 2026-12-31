import { createHash } from "node:crypto";
import { BusinessError } from "@/lib/errors";

const UPLOAD_FOLDER = "axl-forge/products";
/** SVG queda afuera a propósito: puede contener scripts. */
const ALLOWED_FORMATS = "jpg,png,webp,avif";

export interface ImageUploadSignature {
  uploadUrl: string;
  /** Campos que el navegador manda tal cual junto con el archivo. */
  fields: Record<string, string>;
}

/**
 * Formato de firma de Cloudinary: "k=v" ordenados por clave, unidos con "&" y
 * con el secreto pegado al final.
 */
function sign(params: Record<string, string>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1")
    .update(toSign + apiSecret)
    .digest("hex");
}

/** `public_id` de una imagen subida por la app, o `null` si es de otro lado. */
export function getOwnPublicId(url: string, cloudName: string) {
  const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
  if (!url.startsWith(prefix)) return null;
  const publicId = url
    .slice(prefix.length)
    .replace(/^v\d+\//, "")
    .replace(/\.\w+$/, "");
  return publicId.startsWith(`${UPLOAD_FOLDER}/`) ? publicId : null;
}

export const imageService = {
  /**
   * Firma una subida directa del navegador a Cloudinary. El archivo no pasa
   * por nuestro servidor y el API secret nunca sale de él. Cloudinary rechaza
   * la subida si se altera un campo firmado o si pasó más de una hora.
   */
  createUploadSignature(): ImageUploadSignature {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new BusinessError(
        "Cloudinary no está configurado: completá las variables CLOUDINARY_* del servidor",
      );
    }

    const signedParams = {
      allowed_formats: ALLOWED_FORMATS,
      folder: UPLOAD_FOLDER,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };

    const signature = sign(signedParams, apiSecret);

    return {
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      fields: { ...signedParams, api_key: apiKey, signature },
    };
  },
  /**
   * Borra de Cloudinary imágenes que ya no usa ningún producto. No lanza: el
   * producto ya se guardó y, si falla, sólo queda un archivo de más.
   */
  async deleteImages(urls: string[]) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    const publicIds = urls.flatMap(
      (url) => getOwnPublicId(url, cloudName) ?? [],
    );
    await Promise.all(
      publicIds.map(async (publicId) => {
        try {
          const params = {
            invalidate: "true",
            public_id: publicId,
            timestamp: String(Math.floor(Date.now() / 1000)),
          };
          const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
            {
              method: "POST",
              body: new URLSearchParams({
                ...params,
                api_key: apiKey,
                signature: sign(params, apiSecret),
              }),
              signal: AbortSignal.timeout(8000),
            },
          );
          if (!response.ok) {
            throw new Error(`Cloudinary respondió ${response.status}`);
          }
        } catch (error) {
          console.error(`No se pudo borrar la imagen ${publicId}:`, error);
        }
      }),
    );
  },
};
