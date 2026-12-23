"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { CategoryPlain } from "@/types/prisma";

interface FilterSidebarProps {
  categories: CategoryPlain[];
}

export function FilterSidebar({ categories }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category");
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentSearch = searchParams.get("search");

  const [isCategoriesOpen, setIsCategoriesOpen] = useState(true);
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);
  const [searchTerm, setSearchTerm] = useState(currentSearch || "");

  // Sincronizar el término de búsqueda con los cambios en la URL (ej. desde el Navbar)
  useEffect(() => {
    setSearchTerm(currentSearch || "");
  }, [currentSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }

    router.push(`/products?${params.toString()}`, { scroll: false });
  };

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");

    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");

    router.push(`/products?${params.toString()}`);
  };

  const handleClearSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.delete("search");
    router.push(`/products?${params.toString()}`);
    setSearchTerm("");
  };

  // Cambiar de categoría vuelve a la primera página.
  const categoryHref = (name: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.set("category", name);
    return `/products?${params.toString()}`;
  };

  const clearFilters = () => {
    router.push("/products");
    setMinPrice("");
    setMaxPrice("");
    setSearchTerm("");
  };

  return (
    <aside className="w-full lg:w-72 shrink-0">
      <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Filter className="w-4 h-4 text-principal" />
            Filtros
          </h3>
          {(currentCategory ||
            currentMinPrice ||
            currentMaxPrice ||
            currentSearch) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[10px] uppercase font-bold text-principal hover:underline bg-transparent border-none cursor-pointer"
            >
              Limpiar Filtros
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mb-6">Refina tu búsqueda</p>

        <Separator className="mb-6" />

        <div className="space-y-8">
          {/* Search Input */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-principal" />
              Búsqueda
            </h4>
            <form onSubmit={handleSearchSubmit} className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-principal transition-colors" />
              <Input
                type="text"
                placeholder="Buscar componentes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-10 h-10 bg-muted/30 border-border/50 focus:border-principal/50 transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-principal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>

          {/* Categories */}
          <div>
            <button
              type="button"
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="w-full flex items-center justify-between font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 group hover:text-foreground transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-principal" />
                Categorías
              </div>
              {isCategoriesOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>

            {isCategoriesOpen && (
              <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-200 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={categoryHref(category.name)}
                    className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors group ${
                      currentCategory === category.name
                        ? "bg-principal/10 text-principal font-bold"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="text-sm font-medium">{category.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-principal" />
              Rango de Precio
            </h4>
            <form onSubmit={handlePriceSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="minPrice"
                    className="text-[10px] uppercase font-bold text-muted-foreground/60 ml-1 mb-1 block"
                  >
                    Mín.
                  </label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-10 bg-muted/30 border-border/50 focus:border-principal/50 transition-colors"
                  />
                </div>
                <div className="flex-1">
                  <label
                    htmlFor="maxPrice"
                    className="text-[10px] uppercase font-bold text-muted-foreground/60 ml-1 mb-1 block"
                  >
                    Máx.
                  </label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="9999"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-10 bg-muted/30 border-border/50 focus:border-principal/50 transition-colors"
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-principal hover:bg-principal/90 font-bold text-xs h-10 rounded-xl shadow-lg shadow-principal/20"
              >
                Aplicar Rango
              </Button>
            </form>
          </div>

          {/* Search Term Display */}
          {currentSearch && (
            <div className="p-3 bg-principal/5 rounded-xl border border-principal/20 flex items-center justify-between animate-in fade-in zoom-in duration-200">
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-principal/60 mb-0.5">
                  Buscando
                </p>
                <p className="text-sm font-bold truncate">"{currentSearch}"</p>
              </div>
              <button
                type="button"
                onClick={handleClearSearch}
                className="p-1 hover:bg-principal/10 rounded-md transition-colors text-principal"
                title="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
