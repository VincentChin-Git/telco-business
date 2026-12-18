import { Prisma } from '@/generated/prisma/client';
import { ESIM_PROVIDER } from '@/constants';
import { prisma } from '@/lib';

import { esimProviderCardClient, esimProviderProductsClient } from '../index.js';

import { esimList } from '@/seeds';
import type {
  ProviderProductSyncChange,
  ProviderCardInfo,
  ProviderCardSyncResult,
  ProviderProductInfo,
  ProviderProductSyncResult,
} from '@/types';
import { compareFields, concurrentWorker, toDateOrNull, toDecimal } from '@/utils';

const PROVIDER_PAGE_SIZE = ESIM_PROVIDER.PAGINATION.MAX_PAGE_SIZE;
const CARD_REQUEST_CONCURRENCY = 5;
const PRODUCT_TRANSACTION_BATCH_SIZE = 50;
const DEFAULT_MARKUP_MULTIPLIER = new Prisma.Decimal('1.5');

interface DestinationLookup {
  id: string;
  countryCodes: string[];
}

interface ProductSyncContext {
  exchangeRate: Prisma.Decimal;
  destinations: DestinationLookup[];
  destinationIdsByCountryCode: Map<string, string>;
}

export class EsimProductSyncService {
  private progress: ProviderProductSyncResult | null = null;

  constructor(readonly isSeed: boolean = false) {}

  async syncProducts(progress: ProviderProductSyncResult): Promise<ProviderProductSyncResult> {
    this.progress = progress;

    const exchangeRate = await this.getUsdToMyrExchangeRate();
    const destinations = await this.getDestinations();

    const destinationIdsByCountryCode = new Map<string, string>();

    for (const destination of destinations) {
      for (const countryCode of destination.countryCodes) {
        destinationIdsByCountryCode.set(countryCode.toUpperCase(), destination.id);
      }
    }

    const context: ProductSyncContext = {
      exchangeRate,
      destinations,
      destinationIdsByCountryCode,
    };

    console.log('[eSIM Sync] Starting product synchronization.');

    // Step 1: Fetch every provider product page.
    const { products, pagesFetched } = await this.fetchAllProducts();
    this.progress.totalFetched = products.length;
    this.progress.pagesFetched = pagesFetched;

    console.log(`[eSIM Sync] Fetched ${products.length} products.`);

    // Step 2: Fetch and upsert unique card types.
    const cardTypes = [
      ...new Set(
        products
          .map((product) => product.cardType)
          .filter((cardType): cardType is string => Boolean(cardType)),
      ),
    ];

    const { cardsSyncedFail, cardsSynced } = await this.syncCardTypes(cardTypes);
    this.progress.cardsSynced = cardsSynced.length;
    this.progress.cardsSyncedFail = cardsSyncedFail;
    this.progress.cardsSyncedFailCount = cardsSyncedFail.length;

    console.log(`[eSIM Sync] Synchronized ${cardsSynced.length} card types.`);

    // Step 3: Upsert products in database batches.
    await this.syncProductRecords(products, context);

    this.progress.unmappedCountryCodes = [
      ...new Set(
        products.flatMap((product) =>
          product.countryCodeList
            .map((code) => code.toUpperCase())
            .filter((code) => !context.destinationIdsByCountryCode.has(code)),
        ),
      ),
    ].sort();

    console.log('[eSIM Sync] Product synchronization completed.', this.progress);

    this.progress = null;

    return progress;
  }

  private async getUsdToMyrExchangeRate(): Promise<Prisma.Decimal> {
    const currency = await prisma.currency.findUnique({
      where: {
        fromCurrency_toCurrency: {
          fromCurrency: 'USD',
          toCurrency: 'MYR',
        },
      },
    });

    if (!currency || !currency.isActive) {
      throw new Error(
        'An active USD to MYR exchange rate is required before product synchronization.',
      );
    }

    return new Prisma.Decimal(currency.exchangeRate.toString());
  }

  private async getDestinations(): Promise<DestinationLookup[]> {
    return prisma.esimDestination.findMany({
      select: {
        id: true,
        countryCodes: true,
      },
    });
  }

  private async fetchAllProducts(): Promise<{
    products: ProviderProductInfo[];
    pagesFetched: number;
  }> {
    const products: ProviderProductInfo[] = [];
    let pageNum = 1;

    while (true) {
      const response = !this.isSeed
        ? await esimProviderProductsClient.list({
            pageNum,
            pageSize: PROVIDER_PAGE_SIZE,
          })
        : esimList;

      products.push(...response.list);

      console.log(`[eSIM Sync] Fetched page ${pageNum}: ${response.list.length} products.`);

      if (response.list.length < PROVIDER_PAGE_SIZE || products.length >= response.total) {
        break;
      }

      pageNum += 1;
    }

    return { products, pagesFetched: pageNum };
  }

  private async syncCardTypes(cardTypes: string[]): Promise<ProviderCardSyncResult> {
    if (this.isSeed) return { cardsSynced: [], cardsSyncedFail: [] };

    const cardsSyncedFail: ProviderCardSyncResult['cardsSyncedFail'] = [];
    const cardsSynced: ProviderCardSyncResult['cardsSynced'] = (
      await concurrentWorker(cardTypes, CARD_REQUEST_CONCURRENCY, async (cardType) => {
        try {
          const cardResponse = await esimProviderCardClient.detail({ cardType });
          const card = cardResponse.data;

          await prisma.esimCardType.upsert({
            where: { cardType: card.cardType },
            create: {
              cardType: card.cardType,
              timeZone: card.timeZone,
              renewFlag: card.renewFlag,
              supportGetUsage: card.supportGetUsage,
              renewCount: card.renewCount,
            },
            update: {
              timeZone: card.timeZone,
              renewFlag: card.renewFlag,
              supportGetUsage: card.supportGetUsage,
              renewCount: card.renewCount,
            },
          });

          return card;
        } catch (error) {
          cardsSyncedFail.push({ cardType, error: JSON.stringify(error) });
          return;
        }
      })
    ).filter((card): card is ProviderCardInfo => Boolean(card));

    return { cardsSynced, cardsSyncedFail };
  }

  private async syncProductRecords(
    products: ProviderProductInfo[],
    context: ProductSyncContext,
  ): Promise<void> {
    for (let offset = 0; offset < products.length; offset += PRODUCT_TRANSACTION_BATCH_SIZE) {
      const batch = products.slice(offset, offset + PRODUCT_TRANSACTION_BATCH_SIZE);

      const counts = await prisma.$transaction(
        async (tx) => {
          let batchCreated = 0;
          let batchUpdated = 0;
          const batchChanges: ProviderProductSyncChange[] = [];
          const batchCreatedProductCodes: ProviderProductInfo['productCode'][] = [];

          for (const product of batch) {
            const existing = await tx.esimProduct.findUnique({
              where: { productCode: product.productCode },
            });

            const markupMultiplier = existing?.markupMultiplier ?? DEFAULT_MARKUP_MULTIPLIER;

            const netPrice = toDecimal(product.netPrice);

            if (!netPrice) {
              throw new Error(`Product ${product.productCode} has an invalid net price.`);
            }

            const calculatedSellingPrice = netPrice
              .mul(markupMultiplier)
              .mul(context.exchangeRate)
              .toDecimalPlaces(2);

            const sellingPrice =
              existing?.pricingMode === 'MANUAL' ? existing.sellingPrice : calculatedSellingPrice;

            const destinationIds = [
              ...new Set(
                product.countryCodeList
                  .map((code) => context.destinationIdsByCountryCode.get(code.toUpperCase()))
                  .filter((id): id is string => Boolean(id)),
              ),
            ];

            const productData = {
              productName: product.productName,
              productType: product.productType,
              countryCodeList: product.countryCodeList,
              mccList: product.mccList || [],
              netPrice,
              providerCurrency: 'USD',
              periodType: product.periodType || null,
              usagePeriod: product.usagePeriod,
              validityPeriod: product.validityPeriod,
              dataLimited: product.dataLimited,
              dataTotal: product.dataTotal,
              dataUnit: product.dataUnit || null,
              highSpeed: product.highSpeed || null,
              limitSpeed: product.limitSpeed || null,
              activeType: product.activeType,
              ruleDesc: product.ruleDesc,
              cardType: product.cardType || null,
              providerLastModifiedAt: toDateOrNull(product.lastModifiedTime),
              providerRawData: product as unknown as Prisma.InputJsonValue,
              sellingPrice,
              syncedAt: new Date(),
            };

            if (existing) {
              // Exclude internally calculated and synchronization fields.
              const {
                sellingPrice: _sellingPrice,
                syncedAt: _syncedAt,
                providerRawData: _providerRawData,
                ...providerFields
              } = productData;
              void _sellingPrice;
              void _syncedAt;
              void _providerRawData;

              // Compare and record changes from provider
              const changes = compareFields(
                existing as unknown as Record<string, unknown>,
                providerFields as Record<string, unknown>,
              );

              if (Object.keys(changes).length > 0) {
                batchChanges.push({
                  productCode: product.productCode,
                  productName: product.productName,
                  changes,
                });
              }

              // Update
              await tx.esimProduct.update({
                where: {
                  productCode: product.productCode,
                },
                data: {
                  ...productData,
                  destinations: {
                    deleteMany: {},
                    create: destinationIds.map((destinationId) => ({
                      destinationId,
                    })),
                  },
                },
              });
              batchUpdated += 1;
            } else {
              await tx.esimProduct.create({
                data: {
                  ...productData,
                  productCode: product.productCode,
                  pricingMode: 'AUTOMATIC',
                  markupMultiplier: DEFAULT_MARKUP_MULTIPLIER,
                  sellingCurrency: 'MYR',
                  destinations: {
                    create: destinationIds.map((destinationId) => ({
                      destinationId,
                    })),
                  },
                },
              });
              batchCreatedProductCodes.push(product.productCode);
              batchCreated += 1;
            }
          }

          return {
            created: batchCreated,
            updated: batchUpdated,
            changedProducts: batchChanges,
            createdProductCodes: batchCreatedProductCodes,
          };
        },
        {
          maxWait: 10_000,
          timeout: 120_000,
        },
      );

      if (this.progress) {
        this.progress.created += counts.created;
        this.progress.updated += counts.updated;
        this.progress.createdProductCodes.push(...counts.createdProductCodes);
        this.progress.changedProducts.push(...counts.changedProducts);
      }

      console.log(
        `[eSIM Sync] Processed ${Math.min(
          offset + batch.length,
          products.length,
        )}/${products.length} products.`,
      );
    }
  }
}

export const esimProductSyncService = new EsimProductSyncService();
