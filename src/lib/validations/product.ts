import * as z from "zod";

// El input vacío llega como "" y z.coerce lo convertiría en 0: se pasa a
// undefined antes, para que signifique "sin precio".
const optionalPrice = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().positive("Debe ser un precio válido").optional(),
);

export const productSchema = z
  .object({
    name: z.string().min(1, "El nombre es requerido"),
    slug: z
      .string()
      .min(1, "El slug es requerido")
      .regex(/^[a-z0-9-]+$/, {
        message: "Solo minúsculas, números y guiones",
      }),
    description: z.string().optional(),
    price: z.coerce.number().positive("Debe ser un precio válido"),
    // Vacío: sin oferta. Que sea mayor que `price` lo valida el refine de abajo.
    compareAtPrice: optionalPrice,
    stock: z.coerce.number().int().min(0, "No puede ser negativo"),
    // Sólo para "Armá tu PC". Vacío: no se controla la compatibilidad.
    socket: z.string().trim().toUpperCase().optional(),
    memoryType: z.string().trim().toUpperCase().optional(),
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
          // Vacío: la variante usa el precio del producto.
          price: optionalPrice,
          stock: z.coerce.number().int().min(0).default(0),
        }),
      )
      .default([]),
  })
  .refine(
    ({ price, compareAtPrice }) =>
      compareAtPrice === undefined || compareAtPrice > price,
    {
      path: ["compareAtPrice"],
      message: "Tiene que ser mayor que el precio actual",
    },
  );

export type ProductFormData = z.infer<typeof productSchema>;
