import { z } from 'zod';
import { paginationMetaSchema, paginationQuerySchema } from './pagination.schema';

// --------------------------------- helper ---------------------------------
// ISO 4217 currency code
export const currencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, 'Currency code must be a 3-letter uppercase code');

// Decimal(18, 8): maximum 10 integer digits and 8 decimal digits.
export const exchangeRateSchema = z
  .string()
  .regex(
    /^(?:0|[1-9]\d{0,9})(?:\.\d{1,8})?$/,
    'Exchange rate must have up to 10 integer digits and 8 decimal places',
  )
  .refine((value) => Number(value) > 0, {
    message: 'Exchange rate must be greater than zero',
  });
// --------------------------------- helper ---------------------------------

// -------------------------------- response --------------------------------
export const currencyResponseSchema = z.object({
  id: z.string(),
  fromCurrency: currencyCodeSchema,
  toCurrency: currencyCodeSchema,
  exchangeRate: exchangeRateSchema,
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type CurrencyResponse = z.infer<typeof currencyResponseSchema>;
// -------------------------------- response --------------------------------

// -------------------------------- create --------------------------------
export const createCurrencyRequestSchema = z
  .object({
    fromCurrency: currencyCodeSchema,
    toCurrency: currencyCodeSchema,
    exchangeRate: exchangeRateSchema,
  })
  .strict()
  .refine((data) => data.fromCurrency !== data.toCurrency, {
    message: 'Source and target currencies must be different',
    path: ['toCurrency'],
  });

export type CreateCurrencyRequest = z.infer<typeof createCurrencyRequestSchema>;

export const createCurrencyResponseSchema = z.object({
  data: currencyResponseSchema,
});

export type CreateCurrencyResponse = z.infer<typeof createCurrencyResponseSchema>;
// -------------------------------- create --------------------------------

// -------------------------------- list --------------------------------
export const listCurrencyQuerySchema = paginationQuerySchema
  .extend({
    isActive: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  })
  .strict();

export type ListCurrencyQuery = z.infer<typeof listCurrencyQuerySchema>;

export const listCurrencyResponseSchema = z.object({
  data: z.array(currencyResponseSchema),
  pagination: paginationMetaSchema,
});

export type ListCurrencyResponse = z.infer<typeof listCurrencyResponseSchema>;
// -------------------------------- list --------------------------------

// -------------------------------- update --------------------------------
export const updateCurrencyRequestSchema = z
  .object({
    fromCurrency: currencyCodeSchema,
    toCurrency: currencyCodeSchema,
    exchangeRate: exchangeRateSchema,
  })
  .strict()
  .refine((data) => data.fromCurrency !== data.toCurrency, {
    message: 'Source and target currencies must be different',
    path: ['toCurrency'],
  });

export type UpdateCurrencyRequest = z.infer<typeof updateCurrencyRequestSchema>;

export const updateCurrencyResponseSchema = z.object({
  data: currencyResponseSchema,
});

export type UpdateCurrencyResponse = z.infer<typeof updateCurrencyResponseSchema>;
// -------------------------------- update --------------------------------
