import { z } from 'zod';

import { paginationMetaSchema, paginationQuerySchema } from './pagination.schema.js';
import { isoDateSchema, nullableStringSchema } from '../common.schema.js';
import { esimProductSyncReportStatusSchema } from '../enum.schema.js';

// -------------------------------- nested structures --------------------------------
export const providerCardFailInfoSchema = z.object({
  cardType: z.string(),
  error: z.string(),
});

export type ProviderCardFailInfo = z.infer<typeof providerCardFailInfoSchema>;

export const providerProductFieldChangeSchema = z.object({
  old: z.unknown(),
  new: z.unknown(),
});

export type ProviderProductFieldChange = z.infer<typeof providerProductFieldChangeSchema>;

export const providerProductSyncChangeSchema = z.object({
  productCode: z.string(),
  productName: z.string(),
  changes: z.record(z.string(), providerProductFieldChangeSchema),
});

export type ProviderProductSyncChange = z.infer<typeof providerProductSyncChangeSchema>;
// -------------------------------- nested structures --------------------------------

// -------------------------------- response --------------------------------
export const esimProductSyncReportResponseSchema = z.object({
  id: z.string(),

  // Sync statistics
  totalFetched: z.number().int().nonnegative(),
  created: z.number().int().nonnegative(),
  updated: z.number().int().nonnegative(),
  cardsSynced: z.number().int().nonnegative(),
  cardsSyncedFailCount: z.number().int().nonnegative(),
  pagesFetched: z.number().int().nonnegative(),

  // Sync details
  cardsSyncedFail: z.array(providerCardFailInfoSchema),
  unmappedCountryCodes: z.array(z.string()),
  createdProductCodes: z.array(z.string()),
  changedProducts: z.array(providerProductSyncChangeSchema),

  // Execution information
  startedAt: isoDateSchema,
  completedAt: isoDateSchema.nullable(),
  durationMs: z.number().int().nonnegative().nullable(),
  status: esimProductSyncReportStatusSchema,
  errorMessage: nullableStringSchema,

  // Timestamp
  createdAt: isoDateSchema,
});

export type EsimProductSyncReportResponse = z.infer<typeof esimProductSyncReportResponseSchema>;
// -------------------------------- response --------------------------------

// -------------------------------- list --------------------------------
export const listEsimProductSyncReportsQuerySchema = paginationQuerySchema.extend({
  status: esimProductSyncReportStatusSchema.optional(),
});

export type ListEsimProductSyncReportsQuery = z.infer<typeof listEsimProductSyncReportsQuerySchema>;

export const listEsimProductSyncReportsResponseSchema = z.object({
  data: z.array(esimProductSyncReportResponseSchema),
  pagination: paginationMetaSchema,
});

export type ListEsimProductSyncReportsResponse = z.infer<
  typeof listEsimProductSyncReportsResponseSchema
>;
// -------------------------------- list --------------------------------

// ------------------------------ get one -------------------------------
export const getEsimProductSyncReportParamsSchema = z.object({
  id: z.string().min(1, 'Sync report ID is required.'),
});

export type GetEsimProductSyncReportParams = z.infer<typeof getEsimProductSyncReportParamsSchema>;

export const getEsimProductSyncReportResponseSchema = z.object({
  data: esimProductSyncReportResponseSchema.nullable(),
});

export type GetEsimProductSyncReportResponse = z.infer<
  typeof getEsimProductSyncReportResponseSchema
>;
// ------------------------------ get one -------------------------------
