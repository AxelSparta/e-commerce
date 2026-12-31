import type { Metadata } from "next";
import { productService } from "@/services/product.service";
import { PcBuilder } from "./PcBuilder";

export const metadata: Metadata = {
  title: "Armá tu PC | AXL Forge",
  description:
    "Elegí los componentes de tu PC: te mostramos sólo los que son compatibles entre sí.",
};

export default async function PcBuilderPage() {
  const parts = await productService.getPcParts();
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Armá tu PC</h1>
      <p className="text-muted-foreground mt-1 mb-8">
        Elegí cada componente. Ocultamos los que no son compatibles por socket o
        tipo de memoria.
      </p>
      <PcBuilder parts={parts} />
    </div>
  );
}
