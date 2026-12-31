import { connection } from "next/server";
import {
  formatShippingAddress,
  parseShippingAddress,
} from "@/lib/shipping-address";
import { SearchForm } from "@/components/dashboard/SearchForm";
import { orderService } from "@/services/order.service";
import { OrdersTable } from "./OrdersTable";

export default async function OrdenesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; q?: string }>;
}) {
  await connection();

  const { page, status, q } = await searchParams;
  const search = q?.trim() || undefined;
  const currentPage = Math.max(1, Number(page) || 1);
  const currentStatus =
    status && ["PENDING", "PAID", "SHIPPED", "CANCELLED"].includes(status)
      ? status
      : undefined;

  const data = await orderService.getAllOrders({
    status: currentStatus as
      | "PENDING"
      | "PAID"
      | "SHIPPED"
      | "CANCELLED"
      | undefined,
    search,
    page: currentPage,
    pageSize: 10,
  });

  // Campo por campo: un Decimal de más rompería el paso al componente cliente.
  const serializedOrders = data.orders.map((order) => {
    const address = parseShippingAddress(order.shippingAddress);
    return {
      id: order.id,
      status: order.status,
      paymentId: order.paymentId,
      reviewNote: order.reviewNote,
      createdAt: order.createdAt,
      user: order.user,
      shipping: address ? formatShippingAddress(address) : null,
      totalAmount: Number(order.totalAmount),
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Órdenes</h1>
        <p className="text-sm text-muted-foreground">
          Administración de órdenes de compra
        </p>
      </div>

      <SearchForm
        action="/dashboard/ordenes"
        placeholder="Buscar por número, nombre o email"
        defaultValue={search}
        hidden={{ status: currentStatus }}
      />

      <OrdersTable
        orders={serializedOrders}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        currentStatus={currentStatus}
        search={search}
      />
    </div>
  );
}
