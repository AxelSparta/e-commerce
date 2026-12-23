import { BusinessError } from "@/lib/errors";
import type { ReviewInput } from "@/lib/validations/review";
import { orderRepository } from "@/repositories/order.repository";
import { reviewRepository } from "@/repositories/review.repository";
import { userRepository } from "@/repositories/user.repository";

export const reviewService = {
  /** Si el usuario puede reseñar el producto, y su reseña si ya la hizo. */
  async getOwnState(clerkId: string, productId: string) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) return { canReview: false, review: null };
    const [canReview, review] = await Promise.all([
      orderRepository.hasPurchased(user.id, productId),
      reviewRepository.findOwn(user.id, productId),
    ]);
    return { canReview, review };
  },

  async saveReview(clerkId: string, input: ReviewInput) {
    const user = await userRepository.findByClerkId(clerkId);
    if (!user) throw new BusinessError("Usuario no encontrado");
    if (!(await orderRepository.hasPurchased(user.id, input.productId))) {
      throw new BusinessError(
        "Sólo podés opinar sobre productos que hayas comprado",
      );
    }
    return reviewRepository.upsert(user.id, input);
  },

  getReviews(page = 1, pageSize = 10) {
    return reviewRepository.findAll(page, pageSize);
  },

  setHidden(id: string, isHidden: boolean) {
    return reviewRepository.setHidden(id, isHidden);
  },
};
