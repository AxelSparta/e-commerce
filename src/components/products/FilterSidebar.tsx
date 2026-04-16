"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Filter, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface FilterSidebarProps {
  categories: Category[];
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

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");

    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");

    router.push(`/products?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/products");
    setMinPrice("");
    setMaxPrice("");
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
              onClick={clearFilters}
              className="text-[10px] uppercase font-bold text-principal hover:underline bg-transparent border-none cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>
        <p className="text-xs text-muted-foreground mb-6">Refina tu búsqueda</p>

        <Separator className="mb-6" />

        <div className="space-y-8">
          {/* Categories */}
          <div>
            <button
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
                    href={`/products?${new URLSearchParams({
                      ...Object.fromEntries(searchParams.entries()),
                      category: category.name,
                    }).toString()}`}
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
            <div className="p-3 bg-muted/50 rounded-xl border border-dashed border-border flex items-center justify-between">
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-0.5">
                  Buscando
                </p>
                <p className="text-sm font-bold truncate">"{currentSearch}"</p>
              </div>
              <Link
                href={`/products?${new URLSearchParams({
                  ...Object.fromEntries(searchParams.entries()),
                  search: "",
                }).toString()}`}
                className="p-1 hover:bg-white rounded-md transition-colors"
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground rotate-45" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
