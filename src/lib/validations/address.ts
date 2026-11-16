import * as z from "zod";

export const addressSchema = z.object({
  street: z.string().min(5, "La calle debe tener al menos 5 caracteres"),
  number: z.string().optional(),
  apartment: z.string().optional(),
  city: z.string().min(2, "La ciudad debe tener al menos 2 caracteres"),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export type AddressFormData = z.infer<typeof addressSchema>;
