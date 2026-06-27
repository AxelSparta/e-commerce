import { orderRepository } from "@/repositories/order.repository";
import { productRepository } from "@/repositories/product.repository";
import { userRepository } from "@/repositories/user.repository";

export const adminService = {
  async getMetrics() {
    const [metrics, productCount, userCount] = await Promise.all([
      orderRepository.getMetrics(),
      productRepository.getCount(),
      userRepository.getCount(),
    ]);

    return {
      ...metrics,
      activeProducts: productCount,
      totalUsers: userCount,
    };
  },
};
