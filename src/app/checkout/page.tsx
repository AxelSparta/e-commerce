import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cartService } from "@/services/cart.service";
import { addressService } from "@/services/address.service";
import { CheckoutForm } from "./CheckoutForm";
import type { SerializedCartWithItems } from "@/types/prisma";

export default async function CheckoutPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in?redirect=/checkout");
  }

  const [cart, addresses] = await Promise.all([
    cartService.getCart(clerkId),
    addressService.getAddresses(clerkId),
  ]);

  if (!cart || cart.items.length === 0) {
    redirect("/products");
  }

  const inactiveItems = cart.items.filter((item) => !item.product.isActive);
  if (inactiveItems.length > 0) {
    redirect("/cart?inactive=1");
  }

  // Serialize cart for client component if needed (prisma Decimal objects are not serializable directly)
  const serializedCart = JSON.parse(
    JSON.stringify(cart),
  ) as SerializedCartWithItems;

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>
      <CheckoutForm cart={serializedCart} initialAddresses={addresses} />
    </div>
  );
}
