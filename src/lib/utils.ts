import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const priceFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Pesos argentinos, con centavos sólo si los hay: `$8.500`, `$99,50`. */
export function formatPrice(price: number): string {
  return `$${priceFormatter.format(price).replace(/,00$/, "")}`;
}
