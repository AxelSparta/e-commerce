import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
        <CheckCircle2 className="w-12 h-12 text-emerald-500" />
      </div>
      <h1 className="text-4xl font-black mb-2">¡Pedido Confirmado!</h1>
      <p className="text-muted-foreground max-w-md mb-10">
        Gracias por tu compra. Hemos recibido tu pedido y estamos preparándolo.
        Recibirás un correo electrónico con los detalles en breve.
      </p>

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
