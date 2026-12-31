"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createCheckoutPreferenceAction } from "@/actions/order.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";

interface PaymentFormProps {
  addressId: string;
  onBack: () => void;
}

export function PaymentForm({ addressId, onBack }: PaymentFormProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = async () => {
    setIsProcessing(true);

    try {
      const result = await createCheckoutPreferenceAction(addressId);

      if (!result.success || !result.initPoint) {
        throw new Error(
          result.error || "Error al crear la preferencia de pago",
        );
      }

      window.location.href = result.initPoint;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Error al procesar el pago",
      );
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-border/50 shadow-lg shadow-black/5">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xl">Detalles de Pago</CardTitle>
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
          <ShieldCheck className="w-3 h-3" />
          PAGO SEGURO SSL
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="p-4 bg-muted/30 rounded-xl border border-border/50">
            <p className="text-sm text-muted-foreground mb-4">
              Serás redirigido a Mercado Pago para completar tu compra de forma
              segura. Podés pagar con tarjeta, transferencia o dinero en cuenta.
            </p>
          </div>

          <div
            role="note"
            className="p-4 bg-principal/10 rounded-xl border border-principal/30 text-sm space-y-3"
          >
            <p className="font-bold">
              Es una demo: no uses tu cuenta ni tus tarjetas reales
            </p>
            <p>
              Si Mercado Pago se abre con tu cuenta, no sigas: volvé a la tienda
              en una ventana de incógnito y entrá con el comprador de prueba.
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">Tarjeta</dt>
              <dd>5031 7557 3453 0604</dd>
              <dt className="text-muted-foreground">Vencimiento</dt>
              <dd>11/30</dd>
              <dt className="text-muted-foreground">Código</dt>
              <dd>123</dd>
              <dt className="text-muted-foreground">Titular</dt>
              <dd>APRO (pago aprobado)</dd>
              <dt className="text-muted-foreground">DNI</dt>
              <dd>12345678</dd>
            </dl>
            <Link
              href="/ayuda#demo"
              className="inline-block font-bold underline underline-offset-2 hover:text-principal"
            >
              Cómo conseguir el comprador de prueba
            </Link>
          </div>

          <Button
            type="button"
            className="w-full rounded-xl h-12 font-bold"
            onClick={handlePay}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                PROCESANDO...
              </>
            ) : (
              "IR A MERCADO PAGO"
            )}
          </Button>

          <div className="flex gap-4 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-xl h-12"
              onClick={onBack}
              disabled={isProcessing}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              VOLVER A ENVÍO
            </Button>
          </div>

          <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest">
            Tus datos están protegidos por Mercado Pago. No almacenamos
            información bancaria.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
