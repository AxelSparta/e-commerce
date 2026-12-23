"use client";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Star,
  Tags,
  Users,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { ControllerLogo } from "@/components/icons/Controller";

const navItems = [
  { href: "/dashboard", label: "Resumen", icon: LayoutDashboard },
  { href: "/dashboard/productos", label: "Productos", icon: Package },
  { href: "/dashboard/ordenes", label: "Ordenes", icon: ShoppingBag },
  { href: "/dashboard/categorias", label: "Categorías", icon: Tags },
  { href: "/dashboard/resenas", label: "Reseñas", icon: Star },
  { href: "/dashboard/usuarios", label: "Usuarios", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={cn(
          "lg:hidden fixed z-50 p-2 rounded-lg bg-background border border-border shadow-sm",
          isMobileOpen ? "hidden" : "bottom-4 left-4",
        )}
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label={isMobileOpen ? "Cerrar menú" : "Abrir menú"}
      >
        <Menu className="size-5" />
      </button>

      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed lg:sticky top-0 z-50 lg:z-40 min-h-screen lg:h-auto lg:max-h-screen lg:self-start w-64 flex flex-col bg-sidebar border-r border-sidebar-border transition-transform duration-300",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex items-center gap-2 px-6 h-16 border-b border-sidebar-border shrink-0">
          <ControllerLogo className="size-7 text-principal" />
          <span className="font-bold text-lg">AXL Forge</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Separator className="w-auto" />

        <div className="p-4 text-xs text-sidebar-foreground/50 text-center">
          Panel de administración
        </div>
      </aside>
    </>
  );
}
