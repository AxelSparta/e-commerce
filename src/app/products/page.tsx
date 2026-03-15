import { categoryService } from "@/services/category.service";
import { Products } from "@/components/Products";
import { FilterSidebar } from "@/components/products/FilterSidebar";
import type { ProductFilters } from "@/repositories/product.repository";

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    search?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const categories = await categoryService.getCategories();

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
                <p className="text-sm text-muted-foreground">Explora nuestra selección premium de componentes</p>
              </div>
              <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-lg">
                <button className="px-4 py-1.5 text-xs font-bold rounded-md bg-white shadow-sm text-foreground transition-all" type="button">Nuevos</button>
                <button className="px-4 py-1.5 text-xs font-bold rounded-md text-muted-foreground hover:text-foreground transition-all" type="button">Popular</button>
              </div>
            </div>
            
            <Products filters={filters} />
          </main>
        </div>
      </div>
    </div>
  );
}
