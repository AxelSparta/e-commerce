import type {
  ProductFilters,
  ProductSort,
} from "@/repositories/product.repository";
import { productService } from "@/services/product.service";
import type { SerializedProductWithImages } from "@/types/prisma";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";

export function ProductGrid({
  products,
}: {
  products: SerializedProductWithImages[];
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

interface ProductsProps {
  filters?: ProductFilters;
  page?: number;
  pageSize?: number;
  sort?: ProductSort;
  paginated?: boolean;
}

export async function Products({
  filters,
  page = 1,
  pageSize = 24,
  sort,
  paginated = false,
}: ProductsProps) {
  const { products, totalPages } = await productService.getProducts(filters, {
    page,
    pageSize,
    sort,
  });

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
    <>
      <ProductGrid products={products} />
      {paginated && <Pagination page={page} totalPages={totalPages} />}
    </>
  );
}
