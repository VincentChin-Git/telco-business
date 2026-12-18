import { z } from 'zod';

import { esimProductDestinationResponseSchema } from './esim-destination.schema.js';
import { paginationMetaSchema, paginationQuerySchema } from './pagination.schema.js';
import {
  decimalStringSchema,
  isoDateSchema,
  nonNegativeDecimalStringSchema,
  nullableStringSchema,
  positiveDecimalStringSchema,
} from '../common.schema.js';
import {
  esimActivationTypeSchema,
  esimPeriodTypeSchema,
  esimPricingModeSchema,
  esimProductTypeSchema,
} from '../enum.schema.js';

// -------------------------------- response --------------------------------
export const esimProductResponseSchema = z.object({
  id: z.string(),

  // Provider fields
  productCode: z.string(),
  productName: z.string(),
  productType: esimProductTypeSchema,
  countryCodeList: z.array(z.string()),
  mccList: z.array(z.string()),
  netPrice: decimalStringSchema,
  providerCurrency: z.string(),
  periodType: esimPeriodTypeSchema.nullable(),
  usagePeriod: z.number().int(),
  validityPeriod: z.number().int(),
  dataLimited: z.enum(['Y', 'N']),
  dataTotal: z.number().int().nullable(),
  dataUnit: nullableStringSchema,
  highSpeed: nullableStringSchema,
  limitSpeed: nullableStringSchema,
  activeType: esimActivationTypeSchema,
  ruleDesc: z.string(),
  cardType: nullableStringSchema,
  providerLastModifiedAt: isoDateSchema.nullable(),

  // Internal/admin fields
  internalName: nullableStringSchema,
  internalDescription: nullableStringSchema,
  internalNotes: nullableStringSchema,
  pricingMode: esimPricingModeSchema,
  markupMultiplier: positiveDecimalStringSchema,
  sellingPrice: nonNegativeDecimalStringSchema,
  sellingCurrency: z.string(),
  isActive: z.boolean(),

  // Relations
  destinations: z.array(esimProductDestinationResponseSchema),

  // Timestamps
  syncedAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});

export type EsimProductResponse = z.infer<typeof esimProductResponseSchema>;
// -------------------------------- response --------------------------------

// -------------------------------- list --------------------------------
export const listEsimProductsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(100).optional(),
});

export type ListEsimProductsQuery = z.infer<typeof listEsimProductsQuerySchema>;

export const listEsimProductsResponseSchema = z.object({
  data: z.array(esimProductResponseSchema),
  pagination: paginationMetaSchema,
});

export type ListEsimProductsResponse = z.infer<typeof listEsimProductsResponseSchema>;
// -------------------------------- list --------------------------------

// ------------------------------ get one -------------------------------
export const getEsimProductParamsSchema = z.object({
  id: z.string().min(1, 'Product ID is required.'),
});

export type GetEsimProductParams = z.infer<typeof getEsimProductParamsSchema>;

export const getEsimProductResponseSchema = z.object({
  data: esimProductResponseSchema.nullable(),
});

export type GetEsimProductResponse = z.infer<typeof getEsimProductResponseSchema>;
// ------------------------------ get one -------------------------------

// -------------------------------- update --------------------------------
export const updateEsimProductRequestSchema = z
  .object({
    internalName: z.string().max(255).nullable().optional(),
    internalDescription: z.string().max(2000).nullable().optional(),
    internalNotes: z.string().max(5000).nullable().optional(),

    pricingMode: esimPricingModeSchema.optional(),
    markupMultiplier: positiveDecimalStringSchema.optional(),
    sellingPrice: nonNegativeDecimalStringSchema.optional(),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided.');

export type UpdateEsimProductRequest = z.infer<typeof updateEsimProductRequestSchema>;

export const updateEsimProductRequestParamsSchema = z.object({
  id: z.string().min(1, 'Product ID is required.'),
});

export type UpdateEsimProductRequestParams = z.infer<typeof updateEsimProductRequestParamsSchema>;

export const updateEsimProductResponseSchema = z.object({
  data: esimProductResponseSchema,
});

export type UpdateEsimProductResponse = z.infer<typeof updateEsimProductResponseSchema>;
// -------------------------------- update --------------------------------
