import { categoryService } from "@/services/category.service";
import { Products } from "@/components/Products";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export default async function ProductsPage() {
  const categories = await categoryService.getCategories();

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="sticky top-24 bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
              <h3 className="text-xl font-bold mb-2">Filtros</h3>
              <p className="text-xs text-muted-foreground mb-6">Refina tu búsqueda de componentes</p>
              
              <Separator className="mb-6" />
              
              <div className="space-y-8">
                {/* Categories */}
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-principal" />
                    Categorías
                  </h4>
                  <div className="space-y-3">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="checkbox" 
                            className="peer appearance-none w-5 h-5 rounded-md border-2 border-border checked:bg-principal checked:border-principal transition-all cursor-pointer" 
                          />
                          <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-principal" />
                    Rango de Precio
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 space-y-1.5">
                        <Label htmlFor="min-price" className="text-[10px] uppercase font-bold text-muted-foreground/70">Min</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                          <Input id="min-price" type="number" placeholder="0" className="h-10 pl-7 bg-muted/30 border-none focus-visible:ring-principal/30" />
                        </div>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <Label htmlFor="max-price" className="text-[10px] uppercase font-bold text-muted-foreground/70">Max</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                          <Input id="max-price" type="number" placeholder="9999" className="h-10 pl-7 bg-muted/30 border-none focus-visible:ring-principal/30" />
                        </div>
                      </div>
                    </div>
                    
                    {/* Visual Range bar (Decorative) */}
                    <div className="px-1 pt-2">
                      <div className="h-1 w-full bg-border rounded-full relative">
                        <div className="absolute h-full left-0 right-0 bg-principal rounded-full" />
                        <div className="absolute top-1/2 -translate-y-1/2 left-0 w-3 h-3 bg-white border-2 border-principal rounded-full shadow-md" />
                        <div className="absolute top-1/2 -translate-y-1/2 right-0 w-3 h-3 bg-white border-2 border-principal rounded-full shadow-md" />
                      </div>
                    </div>
                  </div>
                </div>

                <Button className="w-full bg-principal hover:bg-principal/90 text-white shadow-lg shadow-principal/20 py-6 text-base font-bold">
                  Aplicar Filtros
                </Button>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="flex-1">
            <div className="bg-card rounded-2xl border border-border/50 p-6 mb-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight">Todos los Productos</h2>
                <p className="text-sm text-muted-foreground">Explora nuestra selección premium</p>
              </div>
              <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-lg">
                <button className="px-4 py-1.5 text-xs font-bold rounded-md bg-white shadow-sm text-foreground">Nuevos</button>
                <button className="px-4 py-1.5 text-xs font-bold rounded-md text-muted-foreground hover:text-foreground">Precio</button>
                <button className="px-4 py-1.5 text-xs font-bold rounded-md text-muted-foreground hover:text-foreground">Popular</button>
              </div>
            </div>
            
            <Products />
          </main>
        </div>
      </div>
    </div>
  );
}
