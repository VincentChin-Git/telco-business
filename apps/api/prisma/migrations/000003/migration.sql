-- CreateEnum
CREATE TYPE "EsimSyncStatus" AS ENUM ('SUCCESS', 'FAILED', 'PARTIAL_SUCCESS');

-- CreateTable
CREATE TABLE "esim_product_sync_reports" (
    "id" TEXT NOT NULL,
    "total_fetched" INTEGER NOT NULL DEFAULT 0,
    "created" INTEGER NOT NULL DEFAULT 0,
    "updated" INTEGER NOT NULL DEFAULT 0,
    "cards_synced" INTEGER NOT NULL DEFAULT 0,
    "cards_synced_fail_count" INTEGER NOT NULL DEFAULT 0,
    "pages_fetched" INTEGER NOT NULL DEFAULT 0,
    "cards_synced_fail" JSONB NOT NULL DEFAULT '[]',
    "unmapped_country_codes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_product_codes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "changed_products" JSONB NOT NULL DEFAULT '[]',
    "started_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "duration_ms" INTEGER,
    "status" "EsimSyncStatus" NOT NULL DEFAULT 'SUCCESS',
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "esim_product_sync_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "esim_product_sync_reports_created_at_idx" ON "esim_product_sync_reports"("created_at");

-- CreateIndex
CREATE INDEX "esim_product_sync_reports_status_created_at_idx" ON "esim_product_sync_reports"("status", "created_at");
