"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SerializedCartWithItems } from "@/types/prisma";
import type { Address } from "@/generated/prisma/client";
import { AddressDialog } from "@/components/profile/AddressDialog";
import { MapPin, CheckCircle2, ShoppingBag, Plus } from "lucide-react";
import { getUnitPrice } from "@/lib/item-price";
import { PaymentForm } from "./PaymentForm";
import Image from "next/image";

interface CheckoutFormProps {
  cart: SerializedCartWithItems;
  initialAddresses: Address[];
}

export function CheckoutForm({ cart, initialAddresses }: CheckoutFormProps) {
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    initialAddresses.length > 0 ? initialAddresses[0].id : null,
  );
  const [step, setStep] = useState<"address" | "payment">("address");
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);

  // Update selection if addresses change (e.g. after adding one) and none is selected
  useEffect(() => {
    if (!selectedAddressId && initialAddresses.length > 0) {
      setSelectedAddressId(initialAddresses[0].id);
    }
  }, [initialAddresses, selectedAddressId]);

  const totalPrice = cart.items.reduce(
    (acc, item) => acc + getUnitPrice(item) * item.quantity,
    0,
  );

  const handleNext = () => {
    if (selectedAddressId) {
      setStep("payment");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        {/* Step Indicators */}
        <div className="flex items-center gap-4 mb-4">
          <div
            className={`flex items-center gap-2 ${step === "address" ? "text-principal font-bold" : "text-muted-foreground"}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === "address" ? "border-principal bg-principal/10" : "border-muted"}`}
            >
              1
            </div>
            <span>Envío</span>
          </div>
          <div className="h-px w-10 bg-muted" />
          <div
            className={`flex items-center gap-2 ${step === "payment" ? "text-principal font-bold" : "text-muted-foreground"}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step === "payment" ? "border-principal bg-principal/10" : "border-muted"}`}
            >
              2
            </div>
            <span>Pago</span>
          </div>
        </div>

        {step === "address" ? (
          <Card className="border-border/50 shadow-lg shadow-black/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl">Dirección de Envío</CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl"
                onClick={() => setIsAddressDialogOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Dirección
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {initialAddresses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {initialAddresses.map((address) => (
                    <button
                      type="button"
                      key={address.id}
                      onClick={() => setSelectedAddressId(address.id)}
                      className={`relative w-full text-left p-4 rounded-xl border-2 cursor-pointer transition-all hover:border-principal/50 ${
                        selectedAddressId === address.id
                          ? "border-principal bg-principal/5"
                          : "border-border/50"
                      }`}
                    >
                      {selectedAddressId === address.id && (
                        <CheckCircle2 className="absolute top-2 right-2 w-5 h-5 text-principal" />
                      )}
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 mt-0.5 text-muted-foreground" />
                        <div className="text-sm">
                          <p className="font-bold">
                            {address.street} {address.number}
                          </p>
                          <p className="text-muted-foreground">
                            {address.apartment ? `${address.apartment}, ` : ""}
                            {address.city}, {address.state}
                          </p>
                          <p className="text-muted-foreground">
                            {address.postalCode}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-xl">
                  <p className="text-muted-foreground mb-4">
                    No tienes direcciones guardadas.
                  </p>
                  <Button
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setIsAddressDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Dirección
                  </Button>
                </div>
              )}
              <Button
                className="w-full mt-4 rounded-xl font-bold h-12"
                disabled={!selectedAddressId}
                onClick={handleNext}
              >
                CONTINUAR AL PAGO
              </Button>
            </CardContent>
          </Card>
        ) : (
          <PaymentForm
            addressId={selectedAddressId as string}
            onBack={() => setStep("address")}
          />
        )}
      </div>

      <AddressDialog
        open={isAddressDialogOpen}
        onOpenChange={setIsAddressDialogOpen}
      />

      <div className="space-y-6">
        <Card className="border-border/50 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Resumen de Compra
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted border border-border/50 shrink-0">
                    {item.product.images && item.product.images.length > 0 ? (
                      <Image
                        src={item.product.images[0].imageUrl}
                        alt={item.product.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <span className="text-[10px] text-muted-foreground/60 font-medium select-none">
                          Sin imagen
                        </span>
                      </div>
                    )}
                    <div className="absolute top-0 right-0 bg-principal text-white text-[10px] font-bold px-1.5 py-0.5 rounded-bl-lg">
                      x{item.quantity}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 py-0.5">
                    <h4 className="text-sm font-bold truncate">
                      {item.product.name}
                      {item.variant && ` (${item.variant.name})`}
                    </h4>
                    <p className="text-sm font-black text-principal mt-1">
                      $
                      {(getUnitPrice(item) * item.quantity).toLocaleString(
                        "es-ES",
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-border/50">
              <div className="flex justify-between text-lg font-black pt-2">
                <span>Total</span>
                <span className="text-principal">
                  ${totalPrice.toLocaleString("es-ES")}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
