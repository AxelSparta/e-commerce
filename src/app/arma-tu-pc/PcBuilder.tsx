"use client";

import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShoppingCart,
  X,
} from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { addPartsToCartAction } from "@/actions/cart.actions";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import {
  isCompatible,
  PC_BUILDER_STEPS,
  type PcBuilderSlug,
  type PcPart,
  type PcSelection,
} from "@/lib/pc-builder";
import { cn, formatPrice } from "@/lib/utils";

interface PcBuilderProps {
  parts: Partial<Record<PcBuilderSlug, PcPart[]>>;
}

export function PcBuilder({ parts }: PcBuilderProps) {
  const [selection, setSelection] = useState<PcSelection>({});
  const [active, setActive] = useState<PcBuilderSlug>(PC_BUILDER_STEPS[0].slug);
  const [isPending, startTransition] = useTransition();
  const { refreshCart } = useCart();

  const selected = Object.values(selection);
  const total = selected.reduce((sum, part) => sum + part.price, 0);
  const all = parts[active] ?? [];
  const options = all.filter((part) => isCompatible(active, part, selection));
  const hidden = all.length - options.length;

  const choose = (part: PcPart) => {
    setSelection({ ...selection, [active]: part });
    const index = PC_BUILDER_STEPS.findIndex((step) => step.slug === active);
    const next = PC_BUILDER_STEPS[index + 1];
    if (next) setActive(next.slug);
  };

  const removePart = (slug: PcBuilderSlug) => {
    const { [slug]: _removed, ...rest } = selection;
    setSelection(rest);
    setActive(slug);
  };

  const reset = () => {
    setSelection({});
    setActive(PC_BUILDER_STEPS[0].slug);
  };

  const addAll = () => {
    startTransition(async () => {
      const result = await addPartsToCartAction(selected.map((p) => p.id));
      if (result.error) toast.error(result.error);
      for (const error of result.errors ?? []) toast.error(error);
      if (result.success) {
        await refreshCart();
        toast.success("Agregamos los componentes a tu carrito");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
      <section>
        <div className="flex flex-wrap gap-2 mb-6">
          {PC_BUILDER_STEPS.map((step) => (
            <Button
              key={step.slug}
              size="sm"
              variant={step.slug === active ? "default" : "outline"}
              className="rounded-full"
              aria-pressed={step.slug === active}
              onClick={() => setActive(step.slug)}
            >
              {selection[step.slug] && <CheckCircle2 className="size-4 mr-1" />}
              {step.label}
            </Button>
          ))}
        </div>

        {hidden > 0 && (
          <p className="text-sm text-muted-foreground mb-4">
            {hidden === 1
              ? "Ocultamos 1 opción incompatible con tu selección."
              : `Ocultamos ${hidden} opciones incompatibles con tu selección.`}
          </p>
        )}

        {options.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            No hay opciones disponibles para este componente.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {options.map((part) => (
              <button
                key={part.id}
                type="button"
                onClick={() => choose(part)}
                aria-pressed={selection[active]?.id === part.id}
                className={cn(
                  "text-left p-4 rounded-2xl border bg-card hover:border-principal transition-colors cursor-pointer",
                  selection[active]?.id === part.id
                    ? "border-principal ring-2 ring-principal/20"
                    : "border-border",
                )}
              >
                <div className="relative aspect-square rounded-xl overflow-hidden bg-muted mb-3">
                  {part.imageUrl && (
                    <Image
                      src={part.imageUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 260px"
                      className="object-cover"
                    />
                  )}
                </div>
                <p className="font-bold text-sm line-clamp-2">{part.name}</p>
                <p className="text-xs text-muted-foreground mt-1 h-4">
                  {[part.socket, part.memoryType].filter(Boolean).join(" · ")}
                </p>
                <p className="font-black text-principal mt-2">
                  {formatPrice(part.price)}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      <aside className="lg:sticky lg:top-24 rounded-2xl border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Tu PC</h2>
          <Button
            variant="ghost"
            size="sm"
            disabled={selected.length === 0 || isPending}
            onClick={reset}
          >
            <RotateCcw className="size-4 mr-1" />
            Empezar de nuevo
          </Button>
        </div>
        <ul className="space-y-3 mb-6">
          {PC_BUILDER_STEPS.map((step) => {
            const part = selection[step.slug];
            return (
              <li
                key={step.slug}
                className="text-sm flex justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{step.label}</p>
                  <p className="font-medium truncate">
                    {part?.name ?? "Sin elegir"}
                  </p>
                </div>
                {part && (
                  <div className="flex items-center gap-1 shrink-0">
                    <span>{formatPrice(part.price)}</span>
                    <button
                      type="button"
                      onClick={() => removePart(step.slug)}
                      aria-label={`Quitar ${step.label}`}
                      className="p-1 cursor-pointer text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="flex justify-between font-black text-lg border-t pt-4 mb-4">
          <span>Total</span>
          <span className="text-principal">{formatPrice(total)}</span>
        </div>
        <Button
          className="w-full h-12 rounded-xl font-bold bg-principal hover:bg-principal/90 text-white"
          disabled={selected.length === 0 || isPending}
          onClick={addAll}
        >
          {isPending ? (
            <Loader2 className="size-4 mr-2 animate-spin" />
          ) : (
            <ShoppingCart className="size-4 mr-2" />
          )}
          Agregar todo al carrito
        </Button>
      </aside>
    </div>
  );
}
