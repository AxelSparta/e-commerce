"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { addUserAddress, updateUserAddress } from "@/actions/user.actions";
import type { Address } from "@/generated/prisma/client";
import { useEffect } from "react";

const addressSchema = z.object({
  street: z.string().min(5, "La dirección debe tener al menos 5 caracteres"),
  city: z.string().min(2, "La ciudad debe tener al menos 2 caracteres"),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().min(2, "El país debe tener al menos 2 caracteres"),
});

interface AddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address?: Address | null;
}

export function AddressDialog({
  open,
  onOpenChange,
  address,
}: AddressDialogProps) {
  const form = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    },
  });

  useEffect(() => {
    if (address) {
      form.reset({
        street: address.street,
        city: address.city,
        state: address.state || "",
        postalCode: address.postalCode || "",
        country: address.country,
      });
    } else {
      form.reset({
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "",
      });
    }
  }, [address, form]);

  async function onSubmit(values: z.infer<typeof addressSchema>) {
    try {
      if (address) {
        const result = await updateUserAddress(address.id, values);
        if (result.success) {
          toast.success("Dirección actualizada");
          onOpenChange(false);
        } else {
          toast.error(result.error || "Error al actualizar la dirección");
        }
      } else {
        const result = await addUserAddress(values as Address);
        if (result.success) {
          toast.success("Dirección agregada");
          onOpenChange(false);
        } else {
          toast.error(result.error || "Error al agregar la dirección");
        }
      }
    } catch {
      toast.error("Algo salió mal");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {address ? "Editar Dirección" : "Agregar Nueva Dirección"}
          </DialogTitle>
          <DialogDescription>
            {address
              ? "Actualiza tu dirección de envío existente."
              : "Agrega una nueva dirección para el envío."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="street"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Calle y Número</FormLabel>
                  <FormControl>
                    <Input placeholder="Calle Falsa 123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ciudad</FormLabel>
                    <FormControl>
                      <Input placeholder="Ciudad" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado / Provincia</FormLabel>
                    <FormControl>
                      <Input placeholder="Estado" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código Postal</FormLabel>
                    <FormControl>
                      <Input placeholder="12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>País</FormLabel>
                    <FormControl>
                      <Input placeholder="País" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button
                type="submit"
                className="bg-principal hover:bg-principal/90 w-full sm:w-auto"
              >
                Guardar dirección
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
