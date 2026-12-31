import * as z from "zod";

export const reviewSchema = z.object({
  productId: z.string().uuid("Producto inválido"),
  rating: z
    .number()
    .int()
    .min(1, "Elegí de 1 a 5 estrellas")
    .max(5, "Elegí de 1 a 5 estrellas"),
  comment: z
    .string()
    .trim()
    .max(1000, "El comentario puede tener hasta 1000 caracteres"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
