import z from 'zod';

export const decimalStringSchema = z
  .string()
  .regex(/^\d+(\.\d+)?$/, 'Must be a valid positive decimal number.');

export const positiveDecimalStringSchema = decimalStringSchema.refine(
  (value) => Number(value) > 0,
  'Value must be greater than zero.',
);

export const nonNegativeDecimalStringSchema = decimalStringSchema.refine(
  (value) => Number(value) >= 0,
  'Value cannot be negative.',
);

export const nullableStringSchema = z.string().nullable();

export const isoDateSchema = z.iso.datetime();
