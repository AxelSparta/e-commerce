-- AlterTable
ALTER TABLE "Order" ADD COLUMN "shippingAddress" JSONB;

-- Backfill: copiar la dirección actual en las órdenes que todavía la tienen.
-- Las órdenes cuya Address ya fue borrada (addressId NULL) quedan sin copia.
UPDATE "Order" o
SET "shippingAddress" = jsonb_strip_nulls(jsonb_build_object(
  'street', a."street",
  'number', a."number",
  'apartment', a."apartment",
  'city', a."city",
  'state', a."state",
  'postalCode', a."postalCode",
  'additionalInfo', a."additionalInfo"
))
FROM "Address" a
WHERE a."id" = o."addressId";
