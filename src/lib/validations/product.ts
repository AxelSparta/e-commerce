import * as z from "zod";

export const productSchema = z.object({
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
        // Presente en variantes ya guardadas: se actualizan por `id`.
        id: z.string().optional(),
        name: z.string().min(1, "El nombre es requerido"),
        // El input vacío llega como "" y z.coerce lo convertiría en 0: se
        // pasa a undefined antes, para que signifique "sin precio propio".
        price: z.preprocess(
          (value) => (value === "" || value === null ? undefined : value),
          z.coerce.number().positive("Debe ser un precio válido").optional(),
        ),
        stock: z.coerce.number().int().min(0).default(0),
      }),
    )
    .default([]),
});

export type ProductFormData = z.infer<typeof productSchema>;
