"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, MapPin, AlertTriangle } from "lucide-react";
import type { Address } from "@/generated/prisma/client";
import { AddressDialog } from "./AddressDialog";
import { deleteUserAddress } from "@/actions/user.actions";
import { toast } from "sonner";

interface AddressListProps {
  addresses: Address[];
}

export function AddressList({ addresses }: AddressListProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEdit = (address: Address) => {
    setSelectedAddress(address);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setSelectedAddress(null);
    setIsDialogOpen(true);
  };

  const openConfirmDialog = (id: string) => {
    setAddressToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!addressToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteUserAddress(addressToDelete);
      if (result.success) {
        toast.success("Dirección eliminada");
        setIsConfirmOpen(false);
      } else {
        toast.error("Error al eliminar la dirección");
      }
    } catch (error) {
      console.error("Error deleting address:", error);
      toast.error("Algo salió mal");
    } finally {
      setIsDeleting(false);
      setAddressToDelete(null);
    }
  };

  return (
    <Card className="border-none sm:border shadow-none sm:shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between px-0 sm:px-6">
        <div>
          <CardTitle>Direcciones</CardTitle>
          <CardDescription>Gestiona tus direcciones de envío.</CardDescription>
        </div>
        <Button
          onClick={handleAdd}
          variant="outline"
          size="sm"
          className="shrink-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar
        </Button>
      </CardHeader>

      <CardContent className="px-0 sm:px-6 pb-6">
        {addresses.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-xl">
            <MapPin className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">
              No se encontraron direcciones.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="group relative flex flex-col justify-between p-4 rounded-xl border bg-card hover:border-principal/50 hover:shadow-md transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between">
                    <p className="font-semibold text-sm">
                      {address.street} {address.number}
                    </p>
                    <MapPin className="h-4 w-4 text-muted-foreground group-hover:text-principal transition-colors" />
                  </div>
                  <div className="text-sm text-muted-foreground space-y-0.5">
                    <p>
                      {address.apartment ? `${address.apartment}, ` : ""}
                      {address.city}, {address.state} {address.postalCode}
                    </p>
                    {address.additionalInfo && (
                      <p className="text-xs text-muted-foreground/80 italic">
                        {address.additionalInfo}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-border/50">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 hover:bg-secondary text-xs"
                    onClick={() => handleEdit(address)}
                  >
                    <Pencil className="mr-2 h-3.5 w-3.5" />
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
                    onClick={() => openConfirmDialog(address.id)}
                  >
                    <Trash2 className="mr-2 h-3.5 w-3.5" />
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <AddressDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        address={selectedAddress}
      />

      {/* Dialog de confirmación de eliminación */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-2">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-xl">¿Eliminar dirección?</DialogTitle>
            <DialogDescription className="text-center">
              Esta acción no se puede deshacer. La dirección se borrará
              permanentemente de tu cuenta.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsConfirmOpen(false)}
              className="w-full sm:flex-1"
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="w-full sm:flex-1"
              disabled={isDeleting}
            >
              {isDeleting ? "Eliminando..." : "Sí, eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
