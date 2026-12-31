import { BusinessError } from "@/lib/errors";
import { favoriteRepository } from "@/repositories/favorite.repository";
import { userRepository } from "@/repositories/user.repository";
import { serializeProduct } from "@/services/product.service";

async function requireUserId(clerkId: string) {
  const user = await userRepository.findByClerkId(clerkId);
  if (!user) throw new BusinessError("Usuario no encontrado");
  return user.id;
}

export const favoriteService = {
  async isFavorite(clerkId: string, productId: string) {
    return favoriteRepository.exists(await requireUserId(clerkId), productId);
  },

  async setFavorite(clerkId: string, productId: string, favorite: boolean) {
    const userId = await requireUserId(clerkId);
    if (favorite) await favoriteRepository.add(userId, productId);
    else await favoriteRepository.remove(userId, productId);
  },

  async getFavorites(clerkId: string) {
    const rows = await favoriteRepository.findProducts(
      await requireUserId(clerkId),
    );
    return rows.map(({ product }) => serializeProduct(product));
  },
};
