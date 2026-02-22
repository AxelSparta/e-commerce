"use client";

import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ControllerLogo } from "@/components/icons/Controller";
import { ModeToggle } from "@/components/mode-toggle";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navLinks = [
    { href: "/category/cpus", label: "CPUs" },
    { href: "/category/gpus", label: "GPUs" },
    { href: "/category/motherboards", label: "Motherboards" },
    { href: "/category/ram", label: "RAM" },
    { href: "/category/storage", label: "Almacenamiento" },
    { href: "/category/cases", label: "Gabinetes" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2 min-w-fit group hover:scale-110 transition-transform">
            <div className="text-principal transition-transform group-hover:scale-110">
              <ControllerLogo className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold tracking-tight bg-linear-to-r from-principal to-principal/70 bg-clip-text text-transparent">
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
          <div className="flex items-center gap-4 flex-1 justify-end">
            <div className="relative max-w-xs w-full hidden md:block group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
              <input
                className="w-full bg-secondary/50 border border-transparent rounded-full py-2 pl-10 pr-4 text-sm focus:bg-background focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/70"
                placeholder="Search components..."
                type="text"
              />
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <ModeToggle />
              <button
                type="button"
                className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                aria-label="User account"
              >
                <User className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground relative"
                aria-label="Shopping cart"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute top-0 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-background">
                  3
                </span>
              </button>
              <button
                type="button"
                className="lg:hidden p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                onClick={toggleMobileMenu}
                aria-label="Toggle menu"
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
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              className="w-full bg-secondary/50 border border-transparent rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Search..."
              type="text"
            />
          </div>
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
          </nav>
        </div>
      </div>
    </header>
  );
}
