import { Prisma } from "@/generated/prisma/client";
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

  /** Cantidad que el usuario ya tiene en el carrito de ese producto/variante. */
  async getItemQuantity(
    clerkId: string,
    productId: string,
    variantId?: string,
  ) {
    const userId = await this.getUserIdByClerkId(clerkId);

    const item = await prisma.cartItem.findFirst({
      where: {
        cart: { userId },
        productId,
        variantId: variantId ?? null,
      },
      select: { quantity: true },
    });
    return item?.quantity ?? 0;
  },

  /** Item del carrito del usuario, con el stock disponible para validarlo. */
  async findItem(clerkId: string, itemId: string) {
    const userId = await this.getUserIdByClerkId(clerkId);

    return prisma.cartItem.findFirst({
      where: { id: itemId, cart: { userId } },
      select: {
        id: true,
        quantity: true,
        product: { select: { name: true, isActive: true, stock: true } },
        variant: { select: { name: true, stock: true } },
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

    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    const incrementExisting = async () => {
      const existingItem = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId,
          variantId: variantId ?? null,
        },
      });
      if (!existingItem) return null;

      return prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: { increment: quantity } },
      });
    };

    const updated = await incrementExisting();
    if (updated) return updated;

    try {
      return await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId ?? null,
          quantity,
        },
      });
    } catch (error) {
      // Otra request creó la misma línea entre el findFirst y el create:
      // el constraint único lo rechaza y sumamos sobre la existente.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const retried = await incrementExisting();
        if (retried) return retried;
      }
      throw error;
    }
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
