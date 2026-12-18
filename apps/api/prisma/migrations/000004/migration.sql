/*
  Warnings:

  - You are about to alter the column `net_price` on the `esim_products` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,6)` to `Decimal(28,2)`.
  - You are about to alter the column `data_total` on the `esim_products` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,4)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "esim_products" ALTER COLUMN "net_price" SET DATA TYPE DECIMAL(28,2),
ALTER COLUMN "data_total" SET DATA TYPE INTEGER;
