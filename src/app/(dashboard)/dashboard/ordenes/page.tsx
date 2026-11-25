import { connection } from "next/server";
import {
  formatShippingAddress,
  parseShippingAddress,
} from "@/lib/shipping-address";
import { orderService } from "@/services/order.service";
import { OrdersTable } from "./OrdersTable";

export default async function OrdenesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  await connection();

  const { page, status } = await searchParams;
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
    page: currentPage,
    pageSize: 10,
  });

  const serializedOrders = data.orders.map(({ shippingAddress, ...o }) => {
    const address = parseShippingAddress(shippingAddress);
    return {
      ...o,
      shipping: address ? formatShippingAddress(address) : null,
      totalAmount: Number(o.totalAmount),
      items: o.items.map((i) => ({
        ...i,
        unitPrice: Number(i.unitPrice),
      })),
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

      <OrdersTable
        orders={serializedOrders}
        total={data.total}
        page={data.page}
        totalPages={data.totalPages}
        currentStatus={currentStatus}
      />
    </div>
  );
}
