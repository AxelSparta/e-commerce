"use client";

import { useAuth } from "@clerk/nextjs";
import { Loader2, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  getReviewStateAction,
  saveReviewAction,
} from "@/actions/review.actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Sólo aparece si el usuario compró el producto. */
export function ReviewForm({ productId }: { productId: string }) {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [canReview, setCanReview] = useState(false);
  const [hasReview, setHasReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSignedIn) {
      setCanReview(false);
      return;
    }
    let cancelled = false;
    getReviewStateAction(productId).then((state) => {
      if (cancelled) return;
      setCanReview(state.canReview);
      setHasReview(state.review !== null);
      setRating(state.review?.rating ?? 0);
      setComment(state.review?.comment ?? "");
    });
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, productId]);

  if (!canReview) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveReviewAction({ productId, rating, comment });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setHasReview(true);
      toast.success("¡Gracias por tu opinión!");
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={submit}
      className="p-6 rounded-2xl border border-border bg-card space-y-4 mb-8"
    >
      <h3 className="font-bold text-lg">
        {hasReview ? "Editar tu opinión" : "Contanos qué te pareció"}
      </h3>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
            aria-pressed={rating === star}
            className="p-1 cursor-pointer"
          >
            <Star
              className={cn(
                "w-6 h-6",
                star <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground/40",
              )}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        aria-label="Comentario"
        placeholder="Comentario (opcional)"
        className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm"
      />
      <Button type="submit" disabled={isPending || rating === 0}>
        {isPending && <Loader2 className="size-4 mr-2 animate-spin" />}
        {hasReview ? "Guardar cambios" : "Publicar opinión"}
      </Button>
    </form>
  );
}
