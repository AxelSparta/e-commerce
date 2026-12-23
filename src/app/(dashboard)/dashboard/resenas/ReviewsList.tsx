"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { setReviewHiddenAction } from "@/actions/review.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ReviewsListProps {
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    isHidden: boolean;
    createdAt: Date;
    user: { name: string | null; email: string };
    product: { name: string; slug: string };
  }[];
}

export function ReviewsList({ reviews }: ReviewsListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (reviews.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground border rounded-lg">
        Todavía no hay reseñas
      </p>
    );
  }

  const toggle = (id: string, isHidden: boolean) => {
    startTransition(async () => {
      const result = await setReviewHiddenAction(id, isHidden);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(isHidden ? "Reseña oculta" : "Reseña visible");
      router.refresh();
    });
  };

  return (
    <ul className="border rounded-lg divide-y">
      {reviews.map((review) => (
        <li key={review.id} className="p-4 flex items-start gap-4">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/products/${review.product.slug}`}
                className="font-medium hover:underline"
              >
                {review.product.name}
              </Link>
              <span className="flex items-center gap-1 text-sm">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                {review.rating}
              </span>
              {review.isHidden && <Badge variant="secondary">Oculta</Badge>}
            </div>
            <p className="text-sm">{review.comment || "Sin comentario"}</p>
            <p className="text-xs text-muted-foreground">
              {review.user.name ?? review.user.email} ·{" "}
              {review.createdAt.toLocaleDateString("es-AR")}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => toggle(review.id, !review.isHidden)}
          >
            {review.isHidden ? "Mostrar" : "Ocultar"}
          </Button>
        </li>
      ))}
    </ul>
  );
}
