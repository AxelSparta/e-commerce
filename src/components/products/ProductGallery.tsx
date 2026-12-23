"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  productName: string;
  images: {
    id: string;
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
  }[];
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Hasta que se elija una miniatura (o si la elegida ya no existe) se muestra
  // la principal.
  const selected =
    images.find((img) => img.id === selectedId) ??
    images.find((img) => img.isMain) ??
    images[0];

  return (
    <div className="space-y-6 w-full max-w-md mx-auto lg:mx-0">
      <div className="aspect-square relative rounded-2xl overflow-hidden bg-white border border-border shadow-sm group">
        {selected ? (
          <Image
            src={selected.imageUrl}
            alt={selected.altText || productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-8 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm text-muted-foreground/60 font-medium select-none">
              Sin imagen
            </span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
          {images.map((image, index) => {
            const isSelected = image.id === selected.id;
            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedId(image.id)}
                aria-label={`Ver imagen ${index + 1} de ${images.length}`}
                aria-pressed={isSelected}
                className={cn(
                  "aspect-square relative rounded-xl overflow-hidden bg-white border cursor-pointer hover:border-principal transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  isSelected
                    ? "border-principal ring-2 ring-principal/10"
                    : "border-border",
                )}
              >
                <Image
                  src={image.imageUrl}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 25vw, 10vw"
                  className="object-contain p-2"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
