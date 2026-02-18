import { cartRepository } from "@/repositories/cart.repository";

export const cartService = {
  async addToCart(userId: string, productId: string) {
    return cartRepository.addItem(userId, productId);
  },
};
