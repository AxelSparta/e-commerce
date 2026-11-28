"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/actions/admin.categories.actions";
import {
  categorySchema,
  type CategoryFormValues,
} from "@/lib/validations/category";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  parent: { id: string; name: string } | null;
  createdAt: Date;
}

interface CategoryTableProps {
  categories: CategoryRow[];
}

export function CategoryTable({ categories }: CategoryTableProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryRow | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", slug: "", parentId: null },
  });

  function openCreate() {
    setEditingCategory(null);
    form.reset({ name: "", slug: "", parentId: null });
    setDialogOpen(true);
  }

  function openEdit(cat: CategoryRow) {
    setEditingCategory(cat);
    form.reset({ name: cat.name, slug: cat.slug, parentId: cat.parentId });
    setDialogOpen(true);
  }

  function generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function handleNameChange(value: string) {
    if (!editingCategory) {
      const currentSlug = form.getValues("slug");
      const generatedSlug = generateSlug(value);
      if (
        !currentSlug ||
        currentSlug === generateSlug(form.getValues("name"))
      ) {
        form.setValue("slug", generatedSlug);
      }
    }
    form.setValue("name", value);
  }

  async function onSubmit(values: CategoryFormValues) {
    setSubmitting(true);
    const result = editingCategory
      ? await updateCategoryAction(editingCategory.id, values)
      : await createCategoryAction(values);

    if (result.success) {
      toast.success(
        editingCategory ? "Categoría actualizada" : "Categoría creada",
      );
      setDialogOpen(false);
      router.refresh();
    } else {
      toast.error(result.error || "Error al guardar la categoría");
    }
    setSubmitting(false);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const result = await deleteCategoryAction(id);
    if (result.success) {
      toast.success("Categoría eliminada");
      router.refresh();
    } else {
      toast.error(result.error || "Error al eliminar la categoría");
    }
    setDeletingId(null);
    setCategoryToDelete(null);
  }

  // Al editar no se ofrece como padre la propia categoría ni sus
  // descendientes (formaría un ciclo; el servicio también lo valida).
  const excludedParents = new Set<string>();
  if (editingCategory) {
    excludedParents.add(editingCategory.id);
    let added = true;
    while (added) {
      added = false;
      for (const c of categories) {
        if (
          c.parentId &&
          excludedParents.has(c.parentId) &&
          !excludedParents.has(c.id)
        ) {
          excludedParents.add(c.id);
          added = true;
        }
      }
    }
  }
  const parentOptions = categories.filter((c) => !excludedParents.has(c.id));

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {categories.length} categorías
        </p>
        <Button
          onClick={openCreate}
          className="bg-principal hover:bg-principal/90"
        >
          <Plus className="size-4 mr-1" />
          Nueva categoría
        </Button>
      </div>

      <div className="border rounded-lg overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b">
              <th className="text-left px-4 py-3 font-medium">Nombre</th>
              <th className="text-left px-4 py-3 font-medium">Slug</th>
              <th className="text-left px-4 py-3 font-medium">
                Categoría padre
              </th>
              <th className="text-right px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No hay categorías aún
                </td>
              </tr>
            ) : (
              categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3 font-medium">{cat.name}</td>
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                    {cat.slug}
                  </td>
                  <td className="px-4 py-3">
                    {cat.parent ? (
                      <Badge variant="secondary" className="text-xs">
                        {cat.parent.name}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(cat)}
                        title="Editar"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setCategoryToDelete(cat)}
                        disabled={deletingId === cat.id}
                        title="Eliminar"
                      >
                        {deletingId === cat.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Trash2 className="size-4 text-destructive" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? "Modificá los datos de la categoría"
                : "Agregá una nueva categoría al catálogo"}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej: Componentes"
                        {...field}
                        onChange={(e) => handleNameChange(e.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: componentes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="parentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría padre</FormLabel>
                    <Select
                      onValueChange={(val) =>
                        field.onChange(val === "__none__" ? null : val)
                      }
                      value={field.value ?? "__none__"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sin categoría padre" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__none__">
                          Sin categoría padre
                        </SelectItem>
                        {parentOptions.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id}>
                            {opt.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && (
                    <Loader2 className="size-4 animate-spin mr-1" />
                  )}
                  {editingCategory ? "Guardar cambios" : "Crear categoría"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => !open && setCategoryToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              ¿Eliminar la categoría «{categoryToDelete?.name}»?
            </DialogTitle>
            <DialogDescription>
              Los productos asociados quedarán sin categoría. Esta acción no se
              puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCategoryToDelete(null)}
              disabled={deletingId !== null}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={deletingId !== null}
              onClick={() =>
                categoryToDelete && handleDelete(categoryToDelete.id)
              }
            >
              {deletingId !== null && (
                <Loader2 className="size-4 animate-spin mr-1" />
              )}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
