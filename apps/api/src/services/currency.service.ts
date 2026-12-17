import { prisma } from '@/lib';
import type {
  CreateCurrencyRequest,
  CreateCurrencyResponse,
  CurrencyResponse,
  ListCurrencyQuery,
  ListCurrencyResponse,
  UpdateCurrencyRequest,
  UpdateCurrencyResponse,
} from '@telco/shared';

export class CurrencyNotFoundError extends Error {
  constructor(fromCurrency: string, toCurrency: string) {
    super(`Currency pair ${fromCurrency}/${toCurrency} was not found.`);
    this.name = 'CurrencyNotFoundError';
  }
}

export class CurrencyAlreadyExistsError extends Error {
  constructor(fromCurrency: string, toCurrency: string) {
    super(`Currency pair ${fromCurrency}/${toCurrency} already exists.`);
    this.name = 'CurrencyAlreadyExistsError';
  }
}

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}

export class CurrencyService {
  private normalizeCurrency(currency: {
    id: string;
    fromCurrency: string;
    toCurrency: string;
    exchangeRate: { toString(): string };
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): CurrencyResponse {
    return {
      id: currency.id,
      fromCurrency: currency.fromCurrency,
      toCurrency: currency.toCurrency,
      exchangeRate: currency.exchangeRate.toString(),
      isActive: currency.isActive,
      createdAt: currency.createdAt.toISOString(),
      updatedAt: currency.updatedAt.toISOString(),
    };
  }

  async createCurrency(request: CreateCurrencyRequest): Promise<CreateCurrencyResponse> {
    const { fromCurrency, toCurrency, exchangeRate } = request;

    try {
      const currency = await prisma.currency.create({
        data: {
          fromCurrency,
          toCurrency,
          exchangeRate,
        },
      });

      return { data: this.normalizeCurrency(currency) };
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        throw new CurrencyAlreadyExistsError(fromCurrency, toCurrency);
      }

      throw error;
    }
  }

  async updateExchangeRate(request: UpdateCurrencyRequest): Promise<UpdateCurrencyResponse> {
    const { fromCurrency, toCurrency, exchangeRate } = request;

    const existingCurrency = await prisma.currency.findUnique({
      where: {
        fromCurrency_toCurrency: {
          fromCurrency,
          toCurrency,
        },
      },
    });

    if (!existingCurrency) {
      throw new CurrencyNotFoundError(fromCurrency, toCurrency);
    }

    const currency = await prisma.currency.update({
      where: {
        id: existingCurrency.id,
      },
      data: {
        exchangeRate,
      },
    });

    return { data: this.normalizeCurrency(currency) };
  }

  async listCurrencies(query: ListCurrencyQuery): Promise<ListCurrencyResponse> {
    const { page, pageSize, isActive } = query;
    const where = {
      ...(isActive !== undefined && { isActive }),
    };

    const [currencies, total] = await prisma.$transaction([
      prisma.currency.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [{ fromCurrency: 'asc' }, { toCurrency: 'asc' }],
      }),
      prisma.currency.count({ where }),
    ]);

    return {
      data: currencies.map((currency) => this.normalizeCurrency(currency)),
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }
}

export const currencyService = new CurrencyService();
