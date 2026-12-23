"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
}

/** Páginas numeradas que conservan los filtros de la URL. */
export function Pagination({ page, totalPages }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  // Primera, última y las vecinas de la actual.
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 2,
  );

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-center gap-2 mt-8"
    >
      {pages.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - pages[i - 1] > 1 && (
            <span className="text-muted-foreground">…</span>
          )}
          <Button
            asChild
            size="sm"
            variant={n === page ? "default" : "outline"}
            className="min-w-9"
          >
            <Link
              href={hrefFor(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={`Página ${n}`}
            >
              {n}
            </Link>
          </Button>
        </span>
      ))}
    </nav>
  );
}
