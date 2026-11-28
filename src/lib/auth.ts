import { auth } from "@clerk/nextjs/server";
import { Role } from "@/generated/prisma/client";
import { BusinessError } from "@/lib/errors";
import { userService } from "@/services/user.service";

export class UnauthorizedError extends Error {
  constructor(message = "No autorizado") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Verifica que la request venga de un usuario ADMIN.
 * Las Server Actions son endpoints POST públicos: proxy.ts sólo protege las
 * páginas de /dashboard, así que cada acción admin debe llamar a este helper.
 */
export async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) throw new UnauthorizedError();

  const user = await userService.getUserByClerkId(userId);
  if (!user || user.role !== Role.ADMIN) throw new UnauthorizedError();

  return user;
}

/**
 * Mensaje de error seguro para devolver desde una Server Action:
 * los errores de autorización y de negocio se exponen tal cual; el resto usa `fallback`
 * (o el mensaje del error si no se pasa uno).
 */
export function toActionError(error: unknown, fallback?: string) {
  if (error instanceof UnauthorizedError || error instanceof BusinessError) {
    return error.message;
  }
  if (fallback) return fallback;
  return error instanceof Error ? error.message : "Error inesperado";
}
