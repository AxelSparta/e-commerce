import { categoryService } from "@/services/category.service";
import { Products } from "@/components/Products";
import { FilterSidebar } from "@/components/products/FilterSidebar";
import type { ProductFilters } from "@/repositories/product.repository";
import type { CategoryPlain } from "@/types/prisma";

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    search?: string;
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
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    search: params.search,
  };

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
                  {params.category || "Todos los Productos"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Explora nuestra selección de componentes
                </p>
              </div>
            </div>

            <Products filters={filters} />
          </main>
        </div>
      </div>
    </div>
  );
}
