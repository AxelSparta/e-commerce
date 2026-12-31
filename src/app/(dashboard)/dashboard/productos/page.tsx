import { connection } from "next/server";
import { productService } from "@/services/product.service";
import { categoryService } from "@/services/category.service";
import { SearchForm } from "@/components/dashboard/SearchForm";
import { ProductTable } from "@/components/products/ProductTable";

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  await connection();

  const { page, q } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const [data, categories] = await Promise.all([
    productService.getProductsAdmin(currentPage, 10, q?.trim() || undefined),
    categoryService.getCategories(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-sm text-muted-foreground">
            Gestión de productos del catálogo
          </p>
        </div>
      </div>

      <SearchForm
        action="/dashboard/productos"
        placeholder="Buscar por nombre"
        defaultValue={q}
      />

      <ProductTable
        products={data.products}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        categories={categories}
      />
    </div>
  );
}
