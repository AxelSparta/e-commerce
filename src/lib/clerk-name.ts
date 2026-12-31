/**
 * Nombre completo a partir de los datos de Clerk, que manda `null` en lo que el
 * usuario no cargó. Sin ninguno devuelve `undefined`, para no pisar el guardado.
 */
export function getClerkName(
  firstName: string | null,
  lastName: string | null,
) {
  return [firstName, lastName].filter(Boolean).join(" ").trim() || undefined;
}
