import { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib';

import type {
  EsimProductResponse,
  GetEsimProductParams,
  GetEsimProductResponse,
  ListEsimProductsQuery,
  ListEsimProductsResponse,
  UpdateEsimProductRequest,
  UpdateEsimProductResponse,
} from '@telco/shared';
import { isPrismaRecordNotFoundError } from './prisma.error';

export class EsimProductNotFoundError extends Error {
  constructor(id: string) {
    super(`eSIM product with ID ${id} was not found.`);
    this.name = 'EsimProductNotFoundError';
  }
}

export class EsimProductPricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EsimProductPricingError';
  }
}

type EsimProductWithDestinations = Prisma.EsimProductGetPayload<{
  include: {
    destinations: {
      include: {
        destination: true;
      };
    };
  };
}>;

const productInclude = {
  destinations: {
    include: {
      destination: true,
    },
  },
} satisfies Prisma.EsimProductInclude;

export class EsimProductService {
  private normalizeProduct(product: EsimProductWithDestinations): EsimProductResponse {
    return {
      id: product.id,

      // Provider fields
      productCode: product.productCode,
      productName: product.productName,
      productType: product.productType,
      countryCodeList: product.countryCodeList,
      mccList: product.mccList,
      netPrice: product.netPrice.toString(),
      providerCurrency: product.providerCurrency,
      periodType: product.periodType as 0 | 1,
      usagePeriod: product.usagePeriod,
      validityPeriod: product.validityPeriod,
      dataLimited: product.dataLimited as 'Y' | 'N',
      dataTotal: product.dataTotal,
      dataUnit: product.dataUnit,
      highSpeed: product.highSpeed,
      limitSpeed: product.limitSpeed,
      activeType: product.activeType,
      ruleDesc: product.ruleDesc,
      cardType: product.cardType,
      providerLastModifiedAt: product.providerLastModifiedAt?.toISOString() ?? null,

      // Internal fields
      internalName: product.internalName,
      internalDescription: product.internalDescription,
      internalNotes: product.internalNotes,
      pricingMode: product.pricingMode,
      markupMultiplier: product.markupMultiplier.toString(),
      sellingPrice: product.sellingPrice.toString(),
      sellingCurrency: product.sellingCurrency,
      isActive: product.isActive,

      // Destinations
      destinations: product.destinations.map(({ destination }) => ({
        id: destination.id,
        code: destination.code,
        name: destination.name,
      })),

      // Timestamps
      syncedAt: product.syncedAt?.toISOString() ?? null,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }

  async listProducts(query: ListEsimProductsQuery): Promise<ListEsimProductsResponse> {
    const { page, pageSize, search } = query;

    const where: Prisma.EsimProductWhereInput = {
      ...(search && {
        OR: [
          {
            productCode: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            productName: {
              contains: search,
              mode: 'insensitive',
            },
          },
        ],
      }),
    };

    const [products, total] = await prisma.$transaction([
      prisma.esimProduct.findMany({
        where,
        include: productInclude,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: {
          productCode: 'asc',
        },
      }),
      prisma.esimProduct.count({ where }),
    ]);

    return {
      data: products.map((product) => this.normalizeProduct(product)),
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getById(query: GetEsimProductParams): Promise<GetEsimProductResponse> {
    const product = await prisma.esimProduct.findUnique({
      where: query,
      include: productInclude,
    });

    return { data: product ? this.normalizeProduct(product) : product };
  }

  async updateProduct(
    id: string,
    request: UpdateEsimProductRequest,
  ): Promise<UpdateEsimProductResponse> {
    const existingProduct = await prisma.esimProduct.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new EsimProductNotFoundError(id);
    }

    const targetPricingMode = request.pricingMode ?? existingProduct.pricingMode;

    if (targetPricingMode === 'AUTOMATIC' && request.sellingPrice !== undefined) {
      throw new EsimProductPricingError(
        'Selling price cannot be manually updated when pricing mode is AUTOMATIC.',
      );
    }

    const data: Prisma.EsimProductUpdateInput = {
      ...(request.internalName !== undefined && {
        internalName: request.internalName,
      }),
      ...(request.internalDescription !== undefined && {
        internalDescription: request.internalDescription,
      }),
      ...(request.internalNotes !== undefined && {
        internalNotes: request.internalNotes,
      }),
      ...(request.pricingMode !== undefined && {
        pricingMode: request.pricingMode,
      }),
      ...(request.markupMultiplier !== undefined && {
        markupMultiplier: new Prisma.Decimal(request.markupMultiplier),
      }),
      ...(request.sellingPrice !== undefined && {
        sellingPrice: new Prisma.Decimal(request.sellingPrice),
      }),
      ...(request.isActive !== undefined && {
        isActive: request.isActive,
      }),
    };

    const shouldRecalculatePrice =
      targetPricingMode === 'AUTOMATIC' &&
      (request.pricingMode === 'AUTOMATIC' || request.markupMultiplier !== undefined);

    if (shouldRecalculatePrice) {
      const currency = await prisma.currency.findUnique({
        where: {
          fromCurrency_toCurrency: {
            fromCurrency: 'USD',
            toCurrency: 'MYR',
          },
        },
      });

      if (!currency || !currency.isActive) {
        throw new EsimProductPricingError('Active USD/MYR exchange rate was not found.');
      }

      const markupMultiplier = new Prisma.Decimal(
        request.markupMultiplier ?? existingProduct.markupMultiplier.toString(),
      );

      data.sellingPrice = existingProduct.netPrice
        .mul(markupMultiplier)
        .mul(currency.exchangeRate)
        .toDecimalPlaces(2);
    }

    try {
      const product = await prisma.esimProduct.update({
        where: { id },
        data,
        include: productInclude,
      });

      return {
        data: this.normalizeProduct(product),
      };
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) {
        throw new EsimProductNotFoundError(id);
      }

      throw error;
    }
  }
}

export const esimProductService = new EsimProductService();
