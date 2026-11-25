"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";
import { updateOrderStatusAction } from "@/actions/admin.orders.actions";
import { toast } from "sonner";
import type { OrderStatus } from "@/generated/prisma/client";

interface OrderRow {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  paymentId: string | null;
  /** Dirección de envío ya formateada; null en órdenes sin copia. */
  shipping: string | null;
  createdAt: Date;
  user: { name: string | null; email: string } | null;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    product: { name: string } | null;
  }>;
}

interface OrdersTableProps {
  orders: OrderRow[];
  total: number;
  page: number;
  totalPages: number;
  currentStatus?: string;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagada",
  SHIPPED: "Enviada",
  CANCELLED: "Cancelada",
};

const STATUS_VARIANTS: Record<
  OrderStatus,
  "secondary" | "default" | "outline" | "destructive"
> = {
  PENDING: "secondary",
  PAID: "default",
  SHIPPED: "outline",
  CANCELLED: "destructive",
};

const AVAILABLE_TRANSITIONS: Record<
  OrderStatus,
  { status: OrderStatus; label: string }[]
> = {
  PENDING: [{ status: "CANCELLED", label: "Cancelar" }],
  PAID: [
    { status: "SHIPPED", label: "Marcar como enviada" },
    { status: "CANCELLED", label: "Cancelar" },
  ],
  SHIPPED: [],
  CANCELLED: [],
};

const STATUS_OPTIONS = [
  { value: "", label: "Todas" },
  { value: "PENDING", label: "Pendientes" },
  { value: "PAID", label: "Pagadas" },
  { value: "SHIPPED", label: "Enviadas" },
  { value: "CANCELLED", label: "Canceladas" },
];

export function OrdersTable({
  orders,
  total,
  page,
  totalPages,
  currentStatus,
}: OrdersTableProps) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  // Orden PAID a punto de cancelarse: se confirma en un diálogo porque la
  // devolución del dinero se hace a mano desde Mercado Pago.
  const [paidToCancel, setPaidToCancel] = useState<OrderRow | null>(null);

  function navigate(params: Record<string, string | undefined>) {
    const sp = new URLSearchParams();
    const status = "status" in params ? params.status : currentStatus;
    const pg = "page" in params ? params.page : String(page);

    if (status) sp.set("status", status);
    if (pg && pg !== "1") sp.set("page", pg);

    const qs = sp.toString();
    router.push(`/dashboard/ordenes${qs ? `?${qs}` : ""}`);
  }

  function handleFilterChange(value: string) {
    navigate({ status: value || undefined, page: undefined });
  }

  function handlePageChange(p: number) {
    navigate({ page: String(p) });
  }

  async function handleUpdateStatus(orderId: string, newStatus: OrderStatus) {
    setUpdatingId(orderId);
    const result = await updateOrderStatusAction(orderId, newStatus);
    if (result.success) {
      toast.success(
        `Orden ${STATUS_LABELS[newStatus].toLowerCase()} correctamente`,
      );
      router.refresh();
    } else {
      toast.error(result.error || "Error al actualizar la orden");
    }
    setUpdatingId(null);
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {STATUS_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              variant={
                currentStatus === opt.value || (!currentStatus && !opt.value)
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() => handleFilterChange(opt.value)}
              className="rounded-full"
            >
              {opt.label}
            </Button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{total} órdenes</p>
      </div>

      <div className="border rounded-lg overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="border-b">
              <th className="text-left px-4 py-3 font-medium">Pedido</th>
              <th className="text-left px-4 py-3 font-medium">Cliente</th>
              <th className="text-left px-4 py-3 font-medium">Envío</th>
              <th className="text-left px-4 py-3 font-medium">Fecha</th>
              <th className="text-right px-4 py-3 font-medium">Total</th>
              <th className="text-center px-4 py-3 font-medium">Estado</th>
              <th className="text-right px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No hay órdenes {currentStatus ? "con este estado" : "aún"}
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const transitions = AVAILABLE_TRANSITIONS[order.status];
                return (
                  <tr
                    key={order.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{order.user?.name ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.user?.email ?? "—"}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-56">
                      {order.shipping ?? "Sin dirección registrada"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {order.createdAt.toLocaleDateString("es-AR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {formatPrice(Number(order.totalAmount))}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant={STATUS_VARIANTS[order.status]}
                        className="text-xs rounded-full"
                      >
                        {STATUS_LABELS[order.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {transitions.length > 0 ? (
                        <div className="flex items-center justify-end gap-1">
                          {transitions.map((t) => (
                            <Button
                              key={t.status}
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                order.status === "PAID" &&
                                t.status === "CANCELLED"
                                  ? setPaidToCancel(order)
                                  : handleUpdateStatus(order.id, t.status)
                              }
                              disabled={updatingId === order.id}
                              className="text-xs"
                            >
                              {updatingId === order.id ? (
                                <Loader2 className="size-3 animate-spin mr-1" />
                              ) : null}
                              {t.label}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Button
                key={pageNum}
                variant={pageNum === page ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(pageNum)}
                className="min-w-9"
              >
                {pageNum}
              </Button>
            ),
          )}
        </div>
      )}

      <Dialog
        open={paidToCancel !== null}
        onOpenChange={(open) => !open && setPaidToCancel(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              ¿Cancelar la orden #{paidToCancel?.id.slice(0, 8).toUpperCase()}?
            </DialogTitle>
            <DialogDescription>
              La orden ya está pagada. Cancelarla devuelve los productos al
              stock, pero no le devuelve el dinero al comprador.
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm space-y-2">
            <p>
              Antes de cancelar, hacé la devolución desde el panel de Mercado
              Pago buscando el pago{" "}
              <span className="font-mono font-bold">
                {paidToCancel?.paymentId ?? "—"}
              </span>{" "}
              por{" "}
              <span className="font-bold">
                {paidToCancel ? formatPrice(paidToCancel.totalAmount) : ""}
              </span>
              .
            </p>
            <p className="text-muted-foreground">
              Si Mercado Pago avisa la devolución, la orden se cancela sola. Si
              ya la cancelaste acá, ese aviso no cambia nada.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaidToCancel(null)}>
              Volver
            </Button>
            <Button
              variant="destructive"
              disabled={updatingId !== null}
              onClick={async () => {
                if (!paidToCancel) return;
                await handleUpdateStatus(paidToCancel.id, "CANCELLED");
                setPaidToCancel(null);
              }}
            >
              {updatingId !== null && (
                <Loader2 className="size-3 animate-spin mr-1" />
              )}
              Ya devolví el pago, cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
