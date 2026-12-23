import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { orderService } from "@/services/order.service";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Calendar } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getOrderItemName, ORDER_STATUS_LABELS } from "@/lib/order-display";

export default async function OrdersPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in?redirect_url=/profile/orders");
  }

  const orders = await orderService.getOrders(clerkId);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-muted/30 py-8 md:py-12">
      <div className="container max-w-4xl mx-auto px-4">
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-center md:text-left space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">Mis Pedidos</h1>
              <p className="text-muted-foreground">
                Consulta el historial y estado de tus compras.
              </p>
            </div>
            <Button asChild variant="outline" className="shrink-0 rounded-xl">
              <Link href="/profile">VOLVER AL PERFIL</Link>
            </Button>
          </div>

          <div className="space-y-6">
            {orders.length > 0 ? (
              orders.map((order) => (
                <Card
                  key={order.id}
                  className="border-border/50 shadow-lg shadow-black/5 overflow-hidden"
                >
                  <CardHeader className="bg-muted/50 border-b border-border/50 px-6 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <div className="space-y-0.5">
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                            Pedido
                          </p>
                          <p className="text-sm font-mono font-bold">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                            Fecha
                          </p>
                          <div className="flex items-center gap-1.5 text-sm font-medium">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(order.createdAt).toLocaleDateString(
                              "es-ES",
                              {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                            Total
                          </p>
                          <p className="text-sm font-black text-principal">
                            ${Number(order.totalAmount).toLocaleString("es-ES")}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          order.status === "PAID" ? "default" : "secondary"
                        }
                        className={`rounded-full px-4 py-1 font-bold ${
                          order.status === "PAID"
                            ? "bg-emerald-500 hover:bg-emerald-600"
                            : ""
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted border border-border/50 shrink-0">
                            {item.product?.images[0]?.imageUrl ? (
                              <Image
                                src={item.product.images[0].imageUrl}
                                alt={item.product?.name || "Producto"}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-[10px] text-muted-foreground/60 font-medium select-none">
                                  Sin imagen
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold truncate">
                              {getOrderItemName(item)}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              Cantidad: {item.quantity} • Precio unitario: $
                              {Number(item.unitPrice).toLocaleString("es-ES")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black">
                              $
                              {(
                                Number(item.unitPrice) * item.quantity
                              ).toLocaleString("es-ES")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="border-border/50 shadow-lg shadow-black/5">
                <CardContent className="flex flex-col items-center justify-center py-20 text-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                    <ShoppingBag className="w-10 h-10 text-muted-foreground/50" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Aún no tienes pedidos</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cuando realices tu primera compra, aparecerá aquí.
                    </p>
                  </div>
                  <Button asChild className="rounded-xl font-bold mt-4 px-8">
                    <Link href="/products">EXPLORAR TIENDA</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
