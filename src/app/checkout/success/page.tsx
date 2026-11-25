import { auth } from "@clerk/nextjs/server";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { orderService } from "@/services/order.service";

interface CheckoutSuccessPageProps {
  // Mercado Pago agrega estos parámetros al volver por la back_url.
  searchParams: Promise<{
    external_reference?: string;
    collection_status?: string;
  }>;
}

interface StatusView {
  icon: ReactNode;
  title: string;
  description: string;
}

const VIEWS = {
  paid: {
    icon: <CheckCircle2 className="w-12 h-12 text-emerald-500" />,
    title: "¡Pago confirmado!",
    description:
      "Gracias por tu compra. Ya estamos preparando tu pedido; podés seguir su estado desde Mis Pedidos.",
  },
  confirming: {
    icon: <Clock className="w-12 h-12 text-amber-500" />,
    title: "Estamos confirmando tu pago",
    description:
      "Mercado Pago aprobó el pago y lo estamos registrando. En unos minutos vas a ver el pedido como pagado en Mis Pedidos.",
  },
  pending: {
    icon: <Clock className="w-12 h-12 text-amber-500" />,
    title: "Tu pago está pendiente",
    description:
      "Mercado Pago todavía no acreditó el pago. Cuando se acredite, el pedido va a figurar como pagado en Mis Pedidos.",
  },
  cancelled: {
    icon: <XCircle className="w-12 h-12 text-destructive" />,
    title: "El pedido fue cancelado",
    description:
      "Si creés que es un error, revisá el detalle en Mis Pedidos o volvé a intentar la compra.",
  },
  unknown: {
    icon: <CheckCircle2 className="w-12 h-12 text-emerald-500" />,
    title: "¡Gracias por tu compra!",
    description: "Podés ver el estado de tu pedido en Mis Pedidos.",
  },
} satisfies Record<string, StatusView>;

async function getStatusView(
  orderId: string | undefined,
  collectionStatus: string | undefined,
): Promise<StatusView> {
  const { userId: clerkId } = await auth();
  if (!clerkId || !orderId) return VIEWS.unknown;

  // getOrderById lanza si la orden no existe o es de otro usuario.
  const order = await orderService
    .getOrderById(clerkId, orderId)
    .catch(() => null);
  if (!order) return VIEWS.unknown;

  switch (order.status) {
    case "PAID":
    case "SHIPPED":
      return VIEWS.paid;
    case "CANCELLED":
      return VIEWS.cancelled;
    case "PENDING":
      // El webhook puede llegar después que el comprador.
      return collectionStatus === "approved" ? VIEWS.confirming : VIEWS.pending;
  }
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const { external_reference, collection_status } = await searchParams;
  const view = await getStatusView(external_reference, collection_status);

  return (
    <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
        {view.icon}
      </div>
      <h1 className="text-4xl font-black mb-2">{view.title}</h1>
      <p className="text-muted-foreground max-w-md mb-10">{view.description}</p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild className="rounded-xl font-bold h-12 px-8">
          <Link href="/profile/orders">VER MIS PEDIDOS</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="rounded-xl font-bold h-12 px-8"
        >
          <Link href="/products">SEGUIR COMPRANDO</Link>
        </Button>
      </div>
    </div>
  );
}
