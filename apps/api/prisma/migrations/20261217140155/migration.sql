-- CreateEnum
CREATE TYPE "EsimProductType" AS ENUM ('DAILY_PACK', 'DATA_PACK');

-- CreateEnum
CREATE TYPE "EsimActivationType" AS ENUM ('AUTO_ACTIVATE', 'ACTIVATE_ON_ORDER');

-- CreateEnum
CREATE TYPE "EsimPricingMode" AS ENUM ('AUTOMATIC', 'MANUAL');

-- CreateTable
CREATE TABLE "currencies" (
    "id" TEXT NOT NULL,
    "from_currency" VARCHAR(3) NOT NULL,
    "to_currency" VARCHAR(3) NOT NULL,
    "exchange_rate" DECIMAL(18,8) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "currencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esim_card_types" (
    "id" TEXT NOT NULL,
    "card_type" TEXT NOT NULL,
    "time_zone" TEXT NOT NULL,
    "renew_flag" BOOLEAN NOT NULL,
    "support_get_usage" BOOLEAN NOT NULL,
    "renew_count" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esim_card_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esim_destinations" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country_codes" TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esim_destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esim_product_destinations" (
    "product_id" TEXT NOT NULL,
    "destination_id" TEXT NOT NULL,

    CONSTRAINT "esim_product_destinations_pkey" PRIMARY KEY ("product_id","destination_id")
);

-- CreateTable
CREATE TABLE "esim_products" (
    "id" TEXT NOT NULL,
    "product_code" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "product_type" "EsimProductType" NOT NULL,
    "country_code_list" TEXT[],
    "mcc_list" TEXT[],
    "net_price" DECIMAL(12,6) NOT NULL,
    "provider_currency" TEXT NOT NULL DEFAULT 'USD',
    "period_type" INTEGER,
    "usage_period" INTEGER NOT NULL,
    "validity_period" INTEGER NOT NULL,
    "data_limited" TEXT NOT NULL,
    "data_total" DECIMAL(12,4),
    "data_unit" TEXT,
    "high_speed" DECIMAL(12,4),
    "limit_speed" DECIMAL(12,4),
    "active_type" "EsimActivationType" NOT NULL,
    "rule_desc" TEXT NOT NULL,
    "card_type" TEXT,
    "provider_last_modified_at" TIMESTAMP(3),
    "provider_raw_data" JSONB,
    "internal_name" TEXT,
    "internal_description" TEXT,
    "internal_notes" TEXT,
    "pricing_mode" "EsimPricingMode" NOT NULL DEFAULT 'AUTOMATIC',
    "markup_multiplier" DECIMAL(8,4) NOT NULL DEFAULT 1.5,
    "selling_price" DECIMAL(12,2) NOT NULL,
    "selling_currency" TEXT NOT NULL DEFAULT 'MYR',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "synced_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esim_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "currencies_is_active_idx" ON "currencies"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "currencies_from_currency_to_currency_key" ON "currencies"("from_currency", "to_currency");

-- CreateIndex
CREATE UNIQUE INDEX "esim_card_types_card_type_key" ON "esim_card_types"("card_type");

-- CreateIndex
CREATE UNIQUE INDEX "esim_destinations_code_key" ON "esim_destinations"("code");

-- CreateIndex
CREATE INDEX "esim_product_destinations_destination_id_idx" ON "esim_product_destinations"("destination_id");

-- CreateIndex
CREATE UNIQUE INDEX "esim_products_product_code_key" ON "esim_products"("product_code");

-- CreateIndex
CREATE INDEX "esim_products_product_type_idx" ON "esim_products"("product_type");

-- CreateIndex
CREATE INDEX "esim_products_is_active_idx" ON "esim_products"("is_active");

-- CreateIndex
CREATE INDEX "esim_products_card_type_idx" ON "esim_products"("card_type");

-- CreateIndex
CREATE INDEX "esim_products_provider_last_modified_at_idx" ON "esim_products"("provider_last_modified_at");

-- CreateIndex
CREATE INDEX "esim_products_selling_price_idx" ON "esim_products"("selling_price");

-- CreateIndex
CREATE UNIQUE INDEX "settings_key_key" ON "settings"("key");

-- CreateIndex
CREATE INDEX "settings_category_idx" ON "settings"("category");

-- AddForeignKey
ALTER TABLE "esim_product_destinations" ADD CONSTRAINT "esim_product_destinations_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "esim_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esim_product_destinations" ADD CONSTRAINT "esim_product_destinations_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "esim_destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esim_products" ADD CONSTRAINT "esim_products_card_type_fkey" FOREIGN KEY ("card_type") REFERENCES "esim_card_types"("card_type") ON DELETE SET NULL ON UPDATE CASCADE;
