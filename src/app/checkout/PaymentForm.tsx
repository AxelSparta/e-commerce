"use client";

import { useEffect, useState } from "react";
import { Wallet } from "@mercadopago/sdk-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createOrderAction } from "@/actions/order.actions";
import { toast } from "sonner";
import { Loader2, ArrowLeft, ShieldCheck } from "lucide-react";

interface PaymentFormProps {
  addressId: string;
  onBack: () => void;
}

export function PaymentForm({ addressId, onBack }: PaymentFormProps) {
  const [preferenceId, setPreferenceId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function initializePayment() {
      try {
        // 1. Create order in PENDING state
        const orderResponse = await createOrderAction(addressId);
        if (!orderResponse.success || !orderResponse.order) {
          throw new Error(orderResponse.error || "Error al crear la orden");
        }

        // 2. Get Mercado Pago Preference ID
        const response = await fetch("/api/checkout/preference", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderResponse.order.id }),
        });

        if (!response.ok) {
          throw new Error("Error al inicializar el pago");
        }

        const data = await response.json();
        setPreferenceId(data.preferenceId);
      } catch (error: unknown) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Error al inicializar el pago",
        );
        onBack();
      } finally {
        setIsInitializing(false);
      }
    }

    initializePayment();
  }, [addressId, onBack]);

  if (isInitializing) {
    return (
      <Card className="border-border/50 shadow-lg shadow-black/5">
        <CardContent className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-principal" />
          <p className="text-muted-foreground animate-pulse">
            Iniciando plataforma de pago segura...
          </p>
        </CardContent>
      </Card>
    );
  }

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
          {preferenceId ? (
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-muted/30 rounded-xl border border-border/50">
                <p className="text-sm text-center text-muted-foreground mb-4">
                  Haz clic en el botón de abajo para completar tu pago de forma
                  segura con Mercado Pago.
                </p>
                <Wallet
                  initialization={{ preferenceId }}
                  customization={{ valueProp: "practicality" }}
                />
              </div>
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-destructive">
                Error al cargar el método de pago.
              </p>
            </div>
          )}

          <div className="flex gap-4 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-xl h-12"
              onClick={onBack}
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
