"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { toast } from "sonner";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/admin.products.actions";
import { useEffect, useState } from "react";
import type { Category } from "@/generated/prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  slug: z
    .string()
    .min(1, "El slug es requerido")
    .regex(/^[a-z0-9-]+$/, {
      message: "Solo minúsculas, números y guiones",
    }),
  description: z.string().optional(),
  price: z.coerce.number().positive("Debe ser un precio válido"),
  stock: z.coerce.number().int().min(0, "No puede ser negativo"),
  isActive: z.boolean().default(true),
  categoryId: z.string().optional().default(""),
  images: z
    .array(
      z.object({
        imageUrl: z.string().url("URL inválida"),
        altText: z.string().optional().default(""),
        isMain: z.boolean().default(false),
        position: z.coerce.number().int().min(0).default(0),
      }),
    )
    .default([]),
  variants: z
    .array(
      z.object({
        name: z.string().min(1, "El nombre es requerido"),
        price: z.coerce.number().optional(),
        stock: z.coerce.number().int().min(0).default(0),
      }),
    )
    .default([]),
});

interface ProductFormData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  categoryId: string | null;
  images: {
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    position: number;
  }[];
  variants: { name: string; price: number | null; stock: number }[];
}

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: ProductFormData | null;
  categories: Category[];
  onSuccess: () => void;
}

function PriceInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground select-none">
        $
      </span>
      <Input
        className="pl-7"
        type="number"
        step="0.01"
        min="0"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories,
  onSuccess,
}: ProductFormDialogProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      price: 0,
      stock: 0,
      isActive: true,
      categoryId: "",
      images: [],
      variants: [],
    },
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({ control: form.control, name: "images" });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control: form.control, name: "variants" });

  useEffect(() => {
    if (open) {
      if (product) {
        form.reset({
          name: product.name,
          slug: product.slug,
          description: product.description ?? "",
          price: product.price,
          stock: product.stock,
          isActive: product.isActive,
          categoryId: product.categoryId ?? "",
          images: product.images.map((img) => ({
            imageUrl: img.imageUrl,
            altText: img.altText ?? "",
            isMain: img.isMain,
            position: img.position,
          })),
          variants: product.variants.map((v) => ({
            name: v.name,
            price: v.price ?? undefined,
            stock: v.stock,
          })),
        });
      } else {
        form.reset({
          name: "",
          slug: "",
          description: "",
          price: 0,
          stock: 0,
          isActive: true,
          categoryId: "",
          images: [],
          variants: [],
        });
      }
    }
  }, [product, open, form]);

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function onSubmit(values: z.infer<typeof productSchema>) {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        images: values.images.map((img, i) => ({
          ...img,
          position: i,
        })),
      };

      if (product) {
        const result = await updateProductAction(product.id, payload);
        if (result.success) {
          toast.success("Producto actualizado");
          onSuccess();
        } else {
          toast.error(result.error || "Error al actualizar");
        }
      } else {
        const result = await createProductAction(payload);
        if (result.success) {
          toast.success("Producto creado");
          onSuccess();
        } else {
          toast.error(result.error || "Error al crear");
        }
      }
    } catch {
      toast.error("Algo salió mal");
    } finally {
      setSubmitting(false);
    }
  }

  const description = product
    ? "Actualiza los datos del producto existente."
    : "Completa los datos para agregar un nuevo producto al catálogo.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? "Editar Producto" : "Nuevo Producto"}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nombre del producto"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          if (!product) {
                            form.setValue("slug", generateSlug(e.target.value));
                          }
                        }}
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
                      <Input placeholder="nombre-del-producto" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <textarea
                      className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      placeholder="Descripción del producto"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio</FormLabel>
                    <FormControl>
                      <PriceInput value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sin categoría" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={field.value}
                      onChange={field.onChange}
                      className="rounded border-border accent-principal"
                    />
                    <FormLabel htmlFor="isActive" className="mb-0">
                      Producto activo
                    </FormLabel>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base">Imágenes</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendImage({
                      imageUrl: "",
                      altText: "",
                      isMain: false,
                      position: 0,
                    })
                  }
                >
                  <Plus className="size-3 mr-1" />
                  Agregar imagen
                </Button>
              </div>
              {imageFields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Sin imágenes. Agregá al menos una URL de imagen.
                </p>
              )}
              {imageFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-start gap-2 p-3 rounded-lg border"
                >
                  <div className="flex-1 grid grid-cols-[1fr_80px] gap-2">
                    <FormField
                      control={form.control}
                      name={`images.${index}.imageUrl`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://..."
                              className="h-8 text-xs"
                              {...f}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`images.${index}.altText`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">
                            Texto alternativo
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Alt"
                              className="h-8 text-xs"
                              {...f}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-5 size-8 shrink-0"
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base">Variantes</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendVariant({ name: "", price: undefined, stock: 0 })
                  }
                >
                  <Plus className="size-3 mr-1" />
                  Agregar variante
                </Button>
              </div>
              {variantFields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Sin variantes. El producto usará el precio y stock base.
                </p>
              )}
              {variantFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-start gap-2 p-3 rounded-lg border"
                >
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <FormField
                      control={form.control}
                      name={`variants.${index}.name`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Nombre</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ej: 500GB"
                              className="h-8 text-xs"
                              {...f}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`variants.${index}.price`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">
                            Precio (opcional)
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="$"
                              className="h-8 text-xs"
                              {...f}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`variants.${index}.stock`}
                      render={({ field: f }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Stock</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              placeholder="0"
                              className="h-8 text-xs"
                              {...f}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-5 size-8 shrink-0"
                    onClick={() => removeVariant(index)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-principal hover:bg-principal/90 w-full sm:w-auto"
              >
                {submitting && <Loader2 className="size-4 mr-2 animate-spin" />}
                {product ? "Guardar cambios" : "Crear producto"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
