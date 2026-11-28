/**
 * Error de regla de negocio con un mensaje pensado para el usuario.
 * `toActionError` lo devuelve tal cual aunque la acción tenga un mensaje
 * genérico de fallback (que sigue ocultando errores de Prisma u otros).
 */
export class BusinessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BusinessError";
  }
}
