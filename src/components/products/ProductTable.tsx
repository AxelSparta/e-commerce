"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Pencil, Plus, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { toggleProductAction } from "@/actions/admin.products.actions";
import { ProductFormDialog } from "@/components/products/ProductFormDialog";
import { toast } from "sonner";
import type { Category } from "@/generated/prisma/client";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  isActive: boolean;
  createdAt: Date;
  images: { imageUrl: string }[];
  category: { name: string } | null;
  _count: { variants: number };
}

interface ProductTableProps {
  products: ProductRow[];
  total: number;
  page: number;
  totalPages: number;
  categories: Category[];
}

export function ProductTable({
  products,
  total,
  page,
  totalPages,
  categories,
}: ProductTableProps) {
  const router = useRouter();
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [editProduct, setEditProduct] = useState<ProductRow | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  async function handleToggle(id: string) {
    setTogglingId(id);
    const result = await toggleProductAction(id);
    if (result.success) {
      toast.success("Estado actualizado");
      router.refresh();
    } else {
      toast.error(result.error || "Error al cambiar estado");
    }
    setTogglingId(null);
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{total} productos</p>
        <Button
          onClick={() => {
            setEditProduct(null);
            setFormOpen(true);
          }}
          className="bg-principal hover:bg-principal/90"
        >
          <Plus className="size-4 mr-1" />
          Nuevo producto
        </Button>
      </div>

      <div className="border rounded-lg overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b">
              <th className="text-left px-4 py-3 font-medium">Producto</th>
              <th className="text-left px-4 py-3 font-medium">Categoría</th>
              <th className="text-right px-4 py-3 font-medium">Precio</th>
              <th className="text-right px-4 py-3 font-medium">Stock</th>
              <th className="text-center px-4 py-3 font-medium">Estado</th>
              <th className="text-right px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((product) => (
              <tr
                key={product.id}
                className="hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-md bg-muted flex items-center justify-center overflow-hidden shrink-0 relative">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0].imageUrl}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground/60 font-medium select-none">
                          Sin imagen
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {product._count.variants} variante
                        {product._count.variants !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {product.category?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">
                  {formatPrice(product.price)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {product.stock}
                </td>
                <td className="px-4 py-3 text-center">
                  <Badge
                    variant={product.isActive ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {product.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggle(product.id)}
                      disabled={togglingId === product.id}
                      title={product.isActive ? "Desactivar" : "Activar"}
                    >
                      {togglingId === product.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : product.isActive ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditProduct(product);
                        setFormOpen(true);
                      }}
                      title="Editar"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Button
                key={pageNum}
                variant={pageNum === page ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (pageNum > 1) params.set("page", String(pageNum));
                  const qs = params.toString();
                  router.push(`/dashboard/productos${qs ? `?${qs}` : ""}`);
                }}
                className="min-w-9"
              >
                {pageNum}
              </Button>
            ),
          )}
        </div>
      )}

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={
          editProduct
            ? {
                id: editProduct.id,
                name: editProduct.name,
                slug: editProduct.slug,
                description: null,
                price: editProduct.price,
                stock: editProduct.stock,
                isActive: editProduct.isActive,
                categoryId:
                  categories.find((c) => c.name === editProduct.category?.name)
                    ?.id ?? null,
                images: editProduct.images.map((img) => ({
                  imageUrl: img.imageUrl,
                  altText: null,
                  isMain: false,
                  position: 0,
                })),
                variants: [],
              }
            : null
        }
        categories={categories}
        onSuccess={() => {
          setFormOpen(false);
          setEditProduct(null);
          router.refresh();
        }}
      />
    </>
  );
}
