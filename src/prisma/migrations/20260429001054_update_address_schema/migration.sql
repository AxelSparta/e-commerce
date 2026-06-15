/*
  Warnings:

  - You are about to drop the column `country` on the `Address` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Address" DROP COLUMN "country",
ADD COLUMN     "additionalInfo" TEXT,
ADD COLUMN     "apartment" TEXT,
ADD COLUMN     "number" TEXT;
