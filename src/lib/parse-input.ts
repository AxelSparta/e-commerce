import type * as z from "zod";
import { BusinessError } from "@/lib/errors";

/** Valida datos que llegan a una Server Action y expone el primer error. */
export function parseInput<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new BusinessError(
      result.error.issues[0]?.message ?? "Datos inválidos",
    );
  }
  return result.data;
}
