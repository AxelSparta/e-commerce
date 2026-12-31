/**
 * Porcentaje de descuento de `price` frente al precio anterior, o `null` si no
 * hay oferta. Se redondea hacia abajo para no anunciar más de lo que se rebaja.
 */
export function getDiscountPercent(
  price: number,
  compareAtPrice: number | null | undefined,
) {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  // En centavos: con decimales, 90 sobre 100 puede dar 9,99… en vez de 10.
  const before = Math.round(compareAtPrice * 100);
  const now = Math.round(price * 100);
  return Math.floor(((before - now) * 100) / before);
}
