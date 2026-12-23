import { connection } from "next/server";
import { Pagination } from "@/components/Pagination";
import { reviewService } from "@/services/review.service";
import { ReviewsList } from "./ReviewsList";

export default async function ResenasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await connection();
  const { page } = await searchParams;
  const data = await reviewService.getReviews(Math.max(1, Number(page) || 1));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reseñas</h1>
        <p className="text-sm text-muted-foreground">
          Las reseñas ocultas no se muestran en la tienda ni cuentan en el
          promedio
        </p>
      </div>
      <ReviewsList reviews={data.reviews} />
      <Pagination page={data.page} totalPages={data.totalPages} />
    </div>
  );
}
