import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductGrid } from "@/components/Products";
import { Button } from "@/components/ui/button";
import { favoriteService } from "@/services/favorite.service";

export default async function FavoritesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in?redirect_url=/profile/favorites");

  const products = await favoriteService.getFavorites(userId);

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Mis Favoritos</h1>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <div className="py-20 text-center space-y-4">
          <p className="text-muted-foreground">
            Todavía no guardaste ningún producto.
          </p>
          <Button asChild>
            <Link href="/products">Ir a la tienda</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
