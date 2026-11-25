import type { Address } from "@/generated/prisma/client";

/** Copia de la dirección de envío guardada en `Order.shippingAddress`. */
export interface ShippingAddress {
  street: string;
  number?: string;
  apartment?: string;
  city: string;
  state?: string;
  postalCode?: string;
  additionalInfo?: string;
}

export function toShippingAddress(address: Address): ShippingAddress {
  return {
    street: address.street,
    number: address.number ?? undefined,
    apartment: address.apartment ?? undefined,
    city: address.city,
    state: address.state ?? undefined,
    postalCode: address.postalCode ?? undefined,
    additionalInfo: address.additionalInfo ?? undefined,
  };
}

/** Lee el JSON de la DB; devuelve null si falta o no tiene la forma esperada. */
export function parseShippingAddress(value: unknown): ShippingAddress | null {
  if (!value || typeof value !== "object") return null;
  const address = value as Partial<ShippingAddress>;
  if (typeof address.street !== "string" || typeof address.city !== "string") {
    return null;
  }
  return address as ShippingAddress;
}

/** "Calle 123, Depto 4B, Ciudad, Provincia (CP 1234)" */
export function formatShippingAddress(address: ShippingAddress): string {
  const street = [address.street, address.number].filter(Boolean).join(" ");
  const city = [address.city, address.state].filter(Boolean).join(", ");
  const postalCode = address.postalCode ? ` (CP ${address.postalCode})` : "";
  return (
    [street, address.apartment, city].filter(Boolean).join(", ") + postalCode
  );
}
