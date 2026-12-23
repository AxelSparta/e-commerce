"use client";

import {
  Heart,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
  UserCog,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ControllerLogo } from "@/components/icons/Controller";
import { ModeToggle } from "@/components/ModeToggle";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { CartDrawer } from "./cart/CartDrawer";
import { useCart } from "@/hooks/use-cart";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { cartCount } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("search", searchTerm);
    params.delete("page");
    router.push(`/products?${params.toString()}`);
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navLinks = [
    { href: "/products", label: "Tienda" },
    { href: "/products?ofertas=1", label: "Ofertas" },
    { href: "/arma-tu-pc", label: "Armá tu PC" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex h-16 items-center justify-between gap-2 md:gap-4">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 min-w-fit group hover:scale-105 transition-transform"
          >
            <div className="text-principal transition-transform group-hover:scale-110">
              <ControllerLogo className="w-8 h-8" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight bg-linear-to-r from-principal to-principal/70 bg-clip-text text-transparent hidden min-[380px]:block">
              AXL Forge
            </h2>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions & Search */}
          <div className="flex items-center gap-2 md:gap-4 flex-1 justify-end">
            <form
              onSubmit={handleSearch}
              className="relative max-w-xs w-full hidden md:block group"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
              <input
                className="w-full bg-secondary/50 border border-transparent rounded-full py-2 pl-10 pr-4 text-sm focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/70"
                placeholder="Buscar componentes..."
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>

            <div className="flex items-center gap-1 sm:gap-2">
              <ModeToggle />

              {isMounted ? (
                <>
                  <SignedOut>
                    <SignInButton mode="modal">
                      <button
                        type="button"
                        className="text-xs sm:text-sm font-medium px-3 sm:px-4 py-2 rounded-full bg-principal text-white hover:bg-principal/90 transition-colors whitespace-nowrap"
                      >
                        <span className="hidden min-[450px]:inline">
                          Iniciar sesión
                        </span>
                        <span className="min-[450px]:hidden">Entrar</span>
                      </button>
                    </SignInButton>
                  </SignedOut>

                  {/* En pantallas chicas está en el menú. Sin sesión, la página
                      lleva a iniciarla y después vuelve a favoritos. */}
                  <Link
                    href="/profile/favorites"
                    className="hidden sm:block p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                    title="Favoritos"
                    aria-label="Favoritos"
                  >
                    <Heart className="w-5 h-5" />
                  </Link>

                  <CartDrawer>
                    <button
                      type="button"
                      className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground relative"
                      aria-label="Carrito de compras"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {cartCount > 0 && (
                        <span className="absolute top-0 -right-1 bg-principal text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-background">
                          {cartCount}
                        </span>
                      )}
                    </button>
                  </CartDrawer>

                  <SignedIn>
                    <Link
                      href="/profile"
                      className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                      title="Mi Perfil"
                    >
                      <UserCog className="w-5 h-5" />
                    </Link>
                    <UserButton />
                  </SignedIn>
                </>
              ) : (
                <div className="w-24" /> // Placeholder to avoid excessive layout shift
              )}

              <button
                type="button"
                className="lg:hidden p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                onClick={toggleMobileMenu}
                aria-label="Abrir menú"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden fixed inset-x-0 top-16 bg-background border-b border-border shadow-lg transition-all duration-300 ease-in-out ${
          isMobileMenuOpen
            ? "translate-y-0 opacity-100 visible"
            : "-translate-y-4 opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="container mx-auto px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              className="w-full bg-secondary/50 border border-transparent rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Buscar..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-3 text-sm font-medium rounded-md hover:bg-secondary hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/profile/favorites"
              className="px-4 py-3 text-sm font-medium rounded-md hover:bg-secondary hover:text-primary transition-colors flex items-center gap-2"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Heart className="w-4 h-4" />
              Favoritos
            </Link>
            {isMounted && (
              <SignedIn>
                <Link
                  href="/profile"
                  className="px-4 py-3 text-sm font-medium rounded-md hover:bg-secondary hover:text-primary transition-colors flex items-center gap-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <User className="w-4 h-4" />
                  Mi Perfil
                </Link>
              </SignedIn>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
