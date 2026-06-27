import { cartRepository } from "@/repositories/cart.repository";
import { productRepository } from "@/repositories/product.repository";

export const cartService = {
  async getCart(userId: string) {
    return cartRepository.getCart(userId);
  },

  async addToCart(
    userId: string,
    productId: string,
    variantId?: string,
    quantity: number = 1,
  ) {
    const active = await productRepository.isActive(productId);
    if (!active) {
      throw new Error("Este producto no está disponible actualmente");
    }

    return cartRepository.addItem(userId, productId, variantId, quantity);
  },

  async updateQuantity(userId: string, itemId: string, quantity: number) {
    return cartRepository.updateQuantity(userId, itemId, quantity);
  },

  async removeItem(userId: string, itemId: string) {
    return cartRepository.removeItem(userId, itemId);
  },

  async clearCart(userId: string) {
    return cartRepository.clearCart(userId);
  },
};
