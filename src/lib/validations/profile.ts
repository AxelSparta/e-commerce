import * as z from "zod";

export const profileSchema = z.object({
  name: z.string().min(2, {
    message: "El nombre debe tener al menos 2 caracteres.",
  }),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
