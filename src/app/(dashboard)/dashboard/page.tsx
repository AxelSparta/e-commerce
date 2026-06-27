import { DollarSign, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { connection } from "next/server";
import { adminService } from "@/services/admin.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";

export default async function DashboardPage() {
  await connection();
  const metrics = await adminService.getMetrics();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Panel de Administración</h1>
        <p className="text-muted-foreground mt-1">
          Resumen general de la tienda
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ingresos Totales
            </CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(metrics.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Órdenes pagadas y enviadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Órdenes Totales
            </CardTitle>
            <ShoppingCart className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalOrders}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {metrics.ordersByStatus.map((s) => (
                <Badge key={s.status} variant="secondary" className="text-xs">
                  {s.status}: {s.count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Órdenes Hoy
            </CardTitle>
            <TrendingUp className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.ordersToday}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Órdenes creadas en las últimas 24h
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Productos Activos
            </CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeProducts}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Usuarios registrados: {metrics.totalUsers}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Órdenes Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay órdenes aún</p>
          ) : (
            <div className="divide-y">
              {metrics.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">
                      {order.items[0]?.product?.name ?? "Producto"}
                      {order.items.length > 1 && ` +${order.items.length - 1}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.user?.name ?? order.user?.email ?? "Usuario"} ·{" "}
                      {order.createdAt.toLocaleDateString("es-AR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {formatPrice(Number(order.totalAmount))}
                    </span>
                    <Badge
                      variant={
                        order.status === "PAID"
                          ? "default"
                          : order.status === "PENDING"
                            ? "secondary"
                            : order.status === "SHIPPED"
                              ? "outline"
                              : "destructive"
                      }
                    >
                      {order.status === "PAID"
                        ? "Pagada"
                        : order.status === "PENDING"
                          ? "Pendiente"
                          : order.status === "SHIPPED"
                            ? "Enviada"
                            : "Cancelada"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
