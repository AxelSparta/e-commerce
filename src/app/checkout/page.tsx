import { auth } from "@clerk/nextjs/server";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cartService } from "@/services/cart.service";
import { addressService } from "@/services/address.service";
import { CheckoutForm } from "./CheckoutForm";
import type { SerializedCartWithItems } from "@/types/prisma";

export default async function CheckoutPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in?redirect_url=/checkout");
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
    return (
      <div className="container mx-auto px-4 py-20 max-w-xl flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold mb-2">
          Hay productos que ya no están disponibles
        </h1>
        <p className="text-muted-foreground mb-4">
          Eliminalos desde el carrito para poder finalizar la compra:
        </p>
        <ul className="mb-8 space-y-1 font-medium">
          {inactiveItems.map((item) => (
            <li key={item.id}>{item.product.name}</li>
          ))}
        </ul>
        <Button asChild className="rounded-xl font-bold h-12 px-8">
          <Link href="/products">SEGUIR COMPRANDO</Link>
        </Button>
      </div>
    );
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
