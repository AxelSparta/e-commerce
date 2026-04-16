import type { Prisma } from "@/generated/prisma/client";

export type ProductWithImages = Prisma.ProductGetPayload<{
  include: {
    images: true;
    category: true;
    variants: true;
    reviews: {
      include: { user: true };
    };
  };
}>;
