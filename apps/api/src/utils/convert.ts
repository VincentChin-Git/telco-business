import { Prisma } from '@/generated/prisma/client';

export function toDecimal(value: string | number | null | undefined): Prisma.Decimal | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const decimal = new Prisma.Decimal(String(value));

  if (!decimal.isFinite()) {
    throw new Error(`Invalid decimal value: ${value}`);
  }

  return decimal;
}

export function toDateOrNull(value?: string): Date | null {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function normalizeForComparison(value: unknown): unknown {
  if (value instanceof Prisma.Decimal) {
    return value.toString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(normalizeForComparison);
  }

  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, normalizeForComparison(item)]),
    );
  }

  return value;
}

export function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
