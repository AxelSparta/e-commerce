import { ShoppingBag } from "lucide-react";

export default function OrdenesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingBag className="size-6 text-muted-foreground" />
        <div>
          <h1 className="text-2xl font-bold">Órdenes</h1>
          <p className="text-sm text-muted-foreground">
            Administración de órdenes de compra
          </p>
        </div>
      </div>
    </div>
  );
}
