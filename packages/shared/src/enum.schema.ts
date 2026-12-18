import z from 'zod';

export const esimProductTypeSchema = z.enum(['DAILY_PACK', 'DATA_PACK']);
export type EsimProductType = z.infer<typeof esimProductTypeSchema>;

export const esimActivationTypeSchema = z.enum(['AUTO_ACTIVATE', 'ACTIVATE_ON_ORDER']);
export type EsimActivationType = z.infer<typeof esimActivationTypeSchema>;

export const esimPricingModeSchema = z.enum(['AUTOMATIC', 'MANUAL']);
export type EsimPricingMode = z.infer<typeof esimPricingModeSchema>;

export const esimPeriodTypeSchema = z.union([z.literal(0), z.literal(1)]);

export const esimProductSyncReportStatusSchema = z.enum(['SUCCESS', 'PARTIAL_SUCCESS', 'FAILED']);

export type EsimProductSyncReportStatus = z.infer<typeof esimProductSyncReportStatusSchema>;
