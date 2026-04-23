import { productService } from "@/services/product.service";
import type { ProductFilters } from "@/repositories/product.repository";
import { ProductCard } from "./ProductCard";
import type { SerializedProductWithImages } from "@/types/prisma";

interface ProductsProps {
  filters?: ProductFilters;
}

export async function Products({ filters }: ProductsProps) {
  const products = await productService.getProducts(filters);

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-xl font-bold text-muted-foreground">
          No se encontraron productos
        </p>
        <p className="text-sm text-muted-foreground/60">
          Prueba ajustando los filtros de búsqueda
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-8">
      {products.map((product) => (
        <ProductCard 
          key={product.id} 
          product={{
            ...product,
            price: Number(product.price),
            variants: product.variants.map(v => ({
              ...v,
              price: v.price ? Number(v.price) : null
            }))
          } as SerializedProductWithImages} 
        />
      ))}
    </div>
  );
}
