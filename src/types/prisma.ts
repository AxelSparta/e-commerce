import type { Prisma } from "@/generated/prisma/client";

export type ProductWithImages = Prisma.ProductGetPayload<{
  include: {
    images: true;
    category: true;
    variants: true;
    // Del autor sólo se expone el nombre: no mandar email ni clerkId al cliente.
    reviews: {
      include: { user: { select: { name: true } } };
    };
  };
}>;

export type SerializedProductWithImages = Omit<
  ProductWithImages,
  "price" | "compareAtPrice" | "variants"
> & {
  price: number;
  compareAtPrice: number | null;
  variants: (Omit<ProductWithImages["variants"][number], "price"> & {
    price: number | null;
  })[];
};

export type CartWithItems = Prisma.CartGetPayload<{
  include: {
    items: {
      include: {
        product: {
          include: {
            images: true;
          };
        };
        variant: true;
      };
    };
  };
}>;

export type SerializedCartWithItems = Omit<CartWithItems, "items"> & {
  items: (Omit<CartWithItems["items"][number], "product" | "variant"> & {
    product: Omit<
      CartWithItems["items"][number]["product"],
      "price" | "compareAtPrice"
    > & {
      price: number;
      compareAtPrice: number | null;
    };
    variant:
      | (Omit<
          Exclude<CartWithItems["items"][number]["variant"], null>,
          "price"
        > & {
          price: number | null;
        })
      | null;
  })[];
};

export type CategoryWithChildren = Prisma.CategoryGetPayload<{
  include: {
    children: true;
  };
}>;

export interface CategoryPlain {
  id: string;
  name: string;
  slug: string;
}

export type UserWithProfile = Prisma.UserGetPayload<{
  include: {
    addresses: true;
    orders: {
      include: {
        items: true;
      };
    };
  };
}>;
