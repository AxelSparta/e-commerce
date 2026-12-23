import type { OrderStatus } from "@/generated/prisma/client";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagada",
  SHIPPED: "Enviada",
  CANCELLED: "Cancelada",
};

/** Nombre con el que se compró; las órdenes viejas usan el actual. */
export function getOrderItemName(item: {
  productName: string | null;
  variantName: string | null;
  product: { name: string } | null;
}) {
  const name = item.productName ?? item.product?.name ?? "Producto eliminado";
  return item.variantName ? `${name} (${item.variantName})` : name;
}
