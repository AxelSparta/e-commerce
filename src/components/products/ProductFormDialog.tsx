"use client";

import Image from "next/image";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Loader2, Upload } from "lucide-react";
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
import { createImageUploadSignatureAction } from "@/actions/admin.images.actions";
import { useEffect, useRef, useState } from "react";
import {
  getImageFileError,
  IMAGE_ACCEPT,
  uploadImage,
} from "@/lib/upload-image";
import { productSchema } from "@/lib/validations/product";
import type { z } from "zod";
import type { Category } from "@/generated/prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ProductFormData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
  socket: string | null;
  memoryType: string | null;
  categoryId: string | null;
  images: {
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    position: number;
  }[];
  variants: {
    id?: string;
    name: string;
    price: number | null;
    stock: number;
  }[];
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
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      price: 0,
      stock: 0,
      isActive: true,
      socket: "",
      memoryType: "",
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
  } = useFieldArray({
    control: form.control,
    name: "variants",
    // Las variantes guardadas traen su `id` de la DB, que se usa para
    // actualizarlas: la clave interna de React va en otra propiedad.
    keyName: "fieldKey",
  });

  useEffect(() => {
    if (open) {
      if (product) {
        form.reset({
          name: product.name,
          slug: product.slug,
          description: product.description ?? "",
          price: product.price,
          compareAtPrice: product.compareAtPrice ?? undefined,
          stock: product.stock,
          isActive: product.isActive,
          socket: product.socket ?? "",
          memoryType: product.memoryType ?? "",
          categoryId: product.categoryId ?? "",
          images: product.images.map((img) => ({
            imageUrl: img.imageUrl,
            altText: img.altText ?? "",
            isMain: img.isMain,
            position: img.position,
          })),
          variants: product.variants.map((v) => ({
            id: v.id,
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
          compareAtPrice: undefined,
          stock: 0,
          isActive: true,
          socket: "",
          memoryType: "",
          categoryId: "",
          images: [],
          variants: [],
        });
      }
    }
    // Al cerrar o cambiar de producto se cancela la subida en curso: si no, la
    // imagen terminaría agregada al formulario de otro producto.
    return () => uploadAbortRef.current?.abort();
  }, [product, open, form]);

  async function handleUpload(files: File[]) {
    const validFiles = files.filter((file) => {
      const error = getImageFileError(file);
      if (error) toast.error(error);
      return !error;
    });
    if (validFiles.length === 0) return;

    const controller = new AbortController();
    uploadAbortRef.current = controller;
    setUploading(true);

    try {
      const signature = await createImageUploadSignatureAction();
      if (controller.signal.aborted) return;
      if (!signature.data) {
        toast.error(signature.error || "Error al preparar la subida");
        return;
      }
      const { data } = signature;

      const results = await Promise.allSettled(
        validFiles.map((file) => uploadImage(file, data, controller.signal)),
      );
      if (controller.signal.aborted) return;

      results.forEach((result, i) => {
        if (result.status === "fulfilled") {
          appendImage(
            { imageUrl: result.value, altText: "", isMain: false, position: 0 },
            { shouldFocus: false },
          );
        } else {
          console.error("Error al subir la imagen:", result.reason);
          toast.error(`No se pudo subir ${validFiles[i].name}`, {
            description:
              result.reason instanceof Error
                ? result.reason.message
                : undefined,
          });
        }
      });
    } catch {
      if (!controller.signal.aborted) toast.error("Error al subir la imagen");
    } finally {
      // Una subida cancelada no debe apagar el indicador de una más nueva.
      if (uploadAbortRef.current === controller) setUploading(false);
    }
  }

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
        // undefined dejaría la oferta como está: null la quita.
        compareAtPrice: values.compareAtPrice ?? null,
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio</FormLabel>
                    <FormControl>
                      <PriceInput
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="compareAtPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio anterior (opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Sólo si está en oferta"
                        {...field}
                        value={field.value ?? ""}
                      />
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
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ""}
                    >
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="socket"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Socket (procesador o mother)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: AM5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="memoryType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de memoria</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: DDR5" {...field} />
                    </FormControl>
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
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT}
                  multiple
                  hidden
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    // Permite volver a elegir el mismo archivo.
                    e.target.value = "";
                    handleUpload(files);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading || submitting}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="size-3 mr-1 animate-spin" />
                  ) : (
                    <Upload className="size-3 mr-1" />
                  )}
                  {uploading ? "Subiendo..." : "Subir imágenes"}
                </Button>
              </div>
              {imageFields.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Sin imágenes. Subí al menos una (JPG, PNG, WebP o AVIF, hasta
                  10 MB).
                </p>
              )}
              {imageFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-start gap-2 p-3 rounded-lg border"
                >
                  <Image
                    src={field.imageUrl}
                    alt={field.altText || `Imagen ${index + 1}`}
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-md border object-cover"
                  />
                  <div className="flex-1">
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
                              placeholder="Descripción de la imagen"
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
                    aria-label="Eliminar imagen"
                  >
                    <Trash2
                      className="size-4 text-destructive"
                      aria-hidden="true"
                    />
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
                  key={field.fieldKey}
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
                              // Sin precio el valor es undefined: "" mantiene el
                              // input controlado (el schema lo vuelve undefined).
                              value={f.value ?? ""}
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
                    aria-label="Eliminar variante"
                  >
                    <Trash2
                      className="size-4 text-destructive"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="submit"
                disabled={submitting || uploading}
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
