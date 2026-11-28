/**
 * Tags de las lecturas cacheadas con `use cache`. Las mutaciones invalidan:
 * - en Server Actions, con `updateTag` (el admin ve su cambio al instante);
 * - en Route Handlers (webhook de MP), con `revalidateTag(tag, { expire: 0 })`.
 *
 * Las lecturas de productos también llevan `CATEGORIES` porque incluyen el
 * nombre de la categoría.
 */
export const CACHE_TAGS = {
  PRODUCTS: "products",
  CATEGORIES: "categories",
} as const;
