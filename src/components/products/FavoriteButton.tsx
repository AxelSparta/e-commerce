"use client";

import { useAuth } from "@clerk/nextjs";
import { Heart } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  getIsFavoriteAction,
  setFavoriteAction,
} from "@/actions/favorite.actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** El estado se pide al montar: la página del producto es igual para todos. */
export function FavoriteButton({ productId }: { productId: string }) {
  const { isSignedIn } = useAuth();
  const [favorite, setFavorite] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSignedIn) {
      setFavorite(false);
      return;
    }
    let cancelled = false;
    getIsFavoriteAction(productId).then((value) => {
      if (!cancelled) setFavorite(value);
    });
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, productId]);

  const toggle = () => {
    startTransition(async () => {
      const next = !favorite;
      const result = await setFavoriteAction(productId, next);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setFavorite(next);
      toast.success(next ? "Guardado en favoritos" : "Quitado de favoritos");
    });
  };

  const label = favorite ? "Quitar de favoritos" : "Añadir a favoritos";
  return (
    <Button
      size="lg"
      variant="secondary"
      className="h-12 w-12 sm:h-14 sm:w-auto sm:px-8 rounded-xl font-bold shrink-0"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={favorite}
      aria-label={label}
    >
      <Heart
        className={cn(
          "w-5 h-5 sm:mr-2",
          favorite && "fill-red-500 text-red-500",
        )}
      />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
