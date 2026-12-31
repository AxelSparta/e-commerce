import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOrderItemName, ORDER_STATUS_LABELS } from "@/lib/order-display";
import {
  formatShippingAddress,
  parseShippingAddress,
} from "@/lib/shipping-address";
import { formatPrice } from "@/lib/utils";
import { orderService } from "@/services/order.service";
import { MarkReviewedButton } from "./MarkReviewedButton";

export default async function OrdenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const order = await orderService.getOrderForAdmin(id);
  if (!order) notFound();

  const address = parseShippingAddress(order.shippingAddress);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">
          Orden #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <Badge variant="secondary">{ORDER_STATUS_LABELS[order.status]}</Badge>
        <Button asChild variant="outline" size="sm" className="ml-auto">
          <Link href="/dashboard/ordenes">Volver</Link>
        </Button>
      </div>

      {order.reviewNote && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm">
          <AlertTriangle className="size-5 text-amber-500 shrink-0" />
          <p className="flex-1">{order.reviewNote}</p>
          <MarkReviewedButton orderId={order.id} />
        </div>
      )}

      <dl className="grid sm:grid-cols-2 gap-4 border rounded-lg p-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Cliente</dt>
          <dd>{order.user?.name ?? "—"}</dd>
          <dd className="text-muted-foreground">{order.user?.email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Fecha</dt>
          <dd>{order.createdAt.toLocaleString("es-AR")}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Envío</dt>
          <dd>{address ? formatShippingAddress(address) : "Sin dirección"}</dd>
          <dd className="text-muted-foreground">{address?.additionalInfo}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Pago de Mercado Pago</dt>
          <dd className="font-mono">{order.paymentId ?? "—"}</dd>
        </div>
      </dl>

      <div className="border rounded-lg overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b">
              <th className="text-left px-4 py-3 font-medium">Producto</th>
              <th className="text-right px-4 py-3 font-medium">Cantidad</th>
              <th className="text-right px-4 py-3 font-medium">Precio</th>
              <th className="text-right px-4 py-3 font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3">{getOrderItemName(item)}</td>
                <td className="px-4 py-3 text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-right">
                  {formatPrice(Number(item.unitPrice))}
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {formatPrice(Number(item.unitPrice) * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t font-bold">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-right">
                Total
              </td>
              <td className="px-4 py-3 text-right">
                {formatPrice(Number(order.totalAmount))}
              </td>
            </tr>
            {order.refundedAmount && (
              <tr className="text-destructive">
                <td colSpan={3} className="px-4 pb-3 text-right">
                  Devuelto
                </td>
                <td className="px-4 pb-3 text-right">
                  -{formatPrice(Number(order.refundedAmount))}
                </td>
              </tr>
            )}
          </tfoot>
        </table>
      </div>
    </div>
  );
}
