import { categoryService } from "@/services/category.service";
import { Products } from "@/components/Products";
import { SortSelect } from "@/components/products/SortSelect";
import { FilterSidebar } from "@/components/products/FilterSidebar";
import type {
  ProductFilters,
  ProductSort,
} from "@/repositories/product.repository";
import type { CategoryPlain } from "@/types/prisma";

const SORTS: ProductSort[] = ["recent", "price-asc", "price-desc", "name"];

/** Un valor no numérico en la URL se ignora en vez de romper la consulta. */
function toPrice(value?: string) {
  const price = Number(value);
  return value && Number.isFinite(price) ? price : undefined;
}

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    search?: string;
    ofertas?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const categoriesRaw = await categoryService.getCategories();

  // Transform to plain objects for serializability (remove Dates, Decimals, etc)
  const categories: CategoryPlain[] = categoriesRaw.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
  }));

  const filters: ProductFilters = {
    category: params.category,
    minPrice: toPrice(params.minPrice),
    maxPrice: toPrice(params.maxPrice),
    search: params.search,
    onSale: params.ofertas === "1",
  };
  const sort = SORTS.find((s) => s === params.sort) ?? "recent";
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filters */}
          <FilterSidebar categories={categories} />

          {/* Product Grid Area */}
          <main className="flex-1">
            <div className="bg-card rounded-2xl border border-border/50 p-6 mb-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight">
                  {params.category ||
                    (filters.onSale ? "Ofertas" : "Todos los Productos")}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Explora nuestra selección de componentes
                </p>
              </div>
              <SortSelect value={sort} />
            </div>

            <Products filters={filters} page={page} sort={sort} paginated />
          </main>
        </div>
      </div>
    </div>
  );
}
