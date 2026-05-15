import { prisma } from "@/lib/prisma";

export const cartRepository = {
  async getUserIdByClerkId(clerkId: string) {
    const user = await prisma.user.findUnique({
      where: { clerkId },
      select: { id: true },
    });
    if (!user) throw new Error("User not found");
    return user.id;
  },

  async getCart(clerkId: string) {
    const userId = await this.getUserIdByClerkId(clerkId);

    return prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
            variant: true,
          },
          orderBy: {
            id: "asc",
          },
        },
      },
    });
  },

  async addItem(
    clerkId: string,
    productId: string,
    variantId?: string,
    quantity: number = 1,
  ) {
    const userId = await this.getUserIdByClerkId(clerkId);

    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
      },
    });

    if (existingItem) {
      return prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    }

    return prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
        quantity,
      },
    });
  },

  async updateQuantity(clerkId: string, itemId: string, quantity: number) {
    const userId = await this.getUserIdByClerkId(clerkId);

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) throw new Error("Cart not found");

    if (quantity <= 0) {
      return this.removeItem(clerkId, itemId);
    }

    return prisma.cartItem.update({
      where: {
        id: itemId,
        cartId: cart.id,
      },
      data: { quantity },
    });
  },

  async removeItem(clerkId: string, itemId: string) {
    const userId = await this.getUserIdByClerkId(clerkId);

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) throw new Error("Cart not found");

    return prisma.cartItem.delete({
      where: {
        id: itemId,
        cartId: cart.id,
      },
    });
  },

  async clearCart(clerkId: string) {
    const userId = await this.getUserIdByClerkId(clerkId);

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) return;

    return prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });
  },
};
