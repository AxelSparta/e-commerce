/** Precio unitario de una línea: el de la variante si tiene uno propio. */
export function getUnitPrice(item: {
  product: { price: unknown };
  variant?: { price: unknown } | null;
}) {
  return Number(item.variant?.price ?? item.product.price);
}
