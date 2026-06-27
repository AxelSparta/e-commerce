import { Tags } from "lucide-react";

export default function CategoriasPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Tags className="size-6 text-muted-foreground" />
        <div>
          <h1 className="text-2xl font-bold">Categorías</h1>
          <p className="text-sm text-muted-foreground">
            Organización de categorías del catálogo
          </p>
        </div>
      </div>
    </div>
  );
}
