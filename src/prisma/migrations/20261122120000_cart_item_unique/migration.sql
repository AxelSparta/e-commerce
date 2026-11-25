-- Fusionar líneas duplicadas (mismo carrito, producto y variante) antes de
-- crear el índice: la cantidad se suma en la línea de menor id.
WITH ranked AS (
  SELECT
    "id",
    MIN("id") OVER w AS "keepId",
    SUM("quantity") OVER w AS "total"
  FROM "CartItem"
  WINDOW w AS (PARTITION BY "cartId", "productId", "variantId")
)
UPDATE "CartItem" AS ci
SET "quantity" = ranked."total"
FROM ranked
WHERE ci."id" = ranked."id" AND ranked."id" = ranked."keepId";

DELETE FROM "CartItem" AS ci
USING "CartItem" AS keep
WHERE ci."cartId" = keep."cartId"
  AND ci."productId" = keep."productId"
  AND ci."variantId" IS NOT DISTINCT FROM keep."variantId"
  AND ci."id" > keep."id";

-- CreateIndex
-- NULLS NOT DISTINCT (PostgreSQL 15+): sin esto, dos items del mismo producto
-- sin variante (variantId NULL) no se considerarían duplicados.
CREATE UNIQUE INDEX "CartItem_cartId_productId_variantId_key" ON "CartItem"("cartId", "productId", "variantId") NULLS NOT DISTINCT;
