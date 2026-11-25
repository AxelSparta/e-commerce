import * as z from "zod";

export const MAX_CART_ITEM_QUANTITY = 99;

const idSchema = z.string().uuid("Identificador inválido");

export const addToCartSchema = z.object({
  productId: idSchema,
  variantId: idSchema.optional(),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(1, "La cantidad debe ser mayor a 0")
    .max(MAX_CART_ITEM_QUANTITY, `Máximo ${MAX_CART_ITEM_QUANTITY} unidades`),
});

export const updateCartItemSchema = z.object({
  itemId: idSchema,
  // 0 elimina el item del carrito.
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(0, "La cantidad no puede ser negativa")
    .max(MAX_CART_ITEM_QUANTITY, `Máximo ${MAX_CART_ITEM_QUANTITY} unidades`),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
