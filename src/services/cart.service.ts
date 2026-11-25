import type * as z from "zod";
import {
  type AddToCartInput,
  addToCartSchema,
  type UpdateCartItemInput,
  updateCartItemSchema,
} from "@/lib/validations/cart";
import { cartRepository } from "@/repositories/cart.repository";
import { productRepository } from "@/repositories/product.repository";

function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Datos inválidos");
  }
  return result.data;
}

function stockError(name: string, available: number) {
  return new Error(
    available <= 0
      ? `${name} no tiene stock disponible`
      : `Sólo quedan ${available} unidades de ${name}`,
  );
}

export const cartService = {
  async getCart(userId: string) {
    return cartRepository.getCart(userId);
  },

  async addToCart(clerkId: string, input: AddToCartInput) {
    const { productId, variantId, quantity } = parseOrThrow(
      addToCartSchema,
      input,
    );

    const product = await productRepository.findForCart(productId, variantId);
    if (!product?.isActive) {
      throw new Error("Este producto no está disponible actualmente");
    }

    const variant = variantId ? product.variants[0] : undefined;
    if (variantId && !variant) {
      throw new Error("La variante seleccionada no pertenece a este producto");
    }

    const available = variant ? variant.stock : product.stock;
    const name = variant ? `${product.name} (${variant.name})` : product.name;
    const inCart = await cartRepository.getItemQuantity(
      clerkId,
      productId,
      variantId,
    );
    if (inCart + quantity > available) {
      throw stockError(name, available - inCart);
    }

    return cartRepository.addItem(clerkId, productId, variantId, quantity);
  },

  async updateQuantity(clerkId: string, input: UpdateCartItemInput) {
    const { itemId, quantity } = parseOrThrow(updateCartItemSchema, input);

    const item = await cartRepository.findItem(clerkId, itemId);
    if (!item) throw new Error("El producto no está en tu carrito");

    // Bajar la cantidad siempre se permite, aunque el stock haya caído.
    if (quantity > item.quantity) {
      if (!item.product.isActive) {
        throw new Error("Este producto no está disponible actualmente");
      }
      const available = item.variant ? item.variant.stock : item.product.stock;
      if (quantity > available) {
        const name = item.variant
          ? `${item.product.name} (${item.variant.name})`
          : item.product.name;
        throw stockError(name, available);
      }
    }

    return cartRepository.updateQuantity(clerkId, itemId, quantity);
  },

  async removeItem(userId: string, itemId: string) {
    return cartRepository.removeItem(userId, itemId);
  },

  async clearCart(userId: string) {
    return cartRepository.clearCart(userId);
  },
};
