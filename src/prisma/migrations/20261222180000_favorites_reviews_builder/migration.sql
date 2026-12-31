-- Compatibilidad para "Armá tu PC"
ALTER TABLE "Product" ADD COLUMN "socket" TEXT, ADD COLUMN "memoryType" TEXT;

-- Avisos para revisión manual y devoluciones
ALTER TABLE "Order" ADD COLUMN "refundedAmount" DECIMAL(10,2), ADD COLUMN "reviewNote" TEXT;

-- Copia de los nombres al momento de la compra
ALTER TABLE "OrderItem" ADD COLUMN "productName" TEXT, ADD COLUMN "variantName" TEXT;
UPDATE "OrderItem" i SET "productName" = p."name" FROM "Product" p WHERE p."id" = i."productId";
UPDATE "OrderItem" i SET "variantName" = v."name" FROM "ProductVariant" v WHERE v."id" = i."variantId";

-- Reseñas: moderación y una por usuario y producto
ALTER TABLE "Review" ADD COLUMN "isHidden" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "Review_userId_productId_key" ON "Review"("userId", "productId");

-- Favoritos
CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Favorite_productId_idx" ON "Favorite"("productId");
CREATE UNIQUE INDEX "Favorite_userId_productId_key" ON "Favorite"("userId", "productId");
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
