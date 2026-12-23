"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { markOrderReviewedAction } from "@/actions/admin.orders.actions";
import { Button } from "@/components/ui/button";

export function MarkReviewedButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await markOrderReviewedAction(orderId);
          if (result.success) router.refresh();
          else toast.error(result.error);
        })
      }
    >
      Marcar como revisada
    </Button>
  );
}
