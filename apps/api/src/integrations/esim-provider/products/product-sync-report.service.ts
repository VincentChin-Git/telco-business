import { prisma } from '@/lib';

import type { ProviderProductSyncResult } from '@/types';
import { toPrismaJson } from '@/utils';

export type ProductSyncReportStatus = 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILED';

interface CreateProductSyncReportInput {
  result: ProviderProductSyncResult;
  startedAt: Date;
  status?: ProductSyncReportStatus;
  errorMessage?: string;
}

export async function createProductSyncReport({
  result,
  startedAt,
  status = 'SUCCESS',
  errorMessage,
}: CreateProductSyncReportInput) {
  const completedAt = new Date();
  const durationMs = Math.max(0, completedAt.getTime() - startedAt.getTime());

  return prisma.esimProductSyncReport.create({
    data: {
      totalFetched: result.totalFetched,
      created: result.created,
      updated: result.updated,

      cardsSynced: result.cardsSynced,
      cardsSyncedFail: toPrismaJson(result.cardsSyncedFail),
      cardsSyncedFailCount: result.cardsSyncedFail.length,

      pagesFetched: result.pagesFetched,
      unmappedCountryCodes: result.unmappedCountryCodes,
      createdProductCodes: result.createdProductCodes,
      changedProducts: toPrismaJson(result.changedProducts),

      startedAt,
      completedAt,
      durationMs,

      status,
      errorMessage,
    },
  });
}

export function createEmptyProductSyncResult(): ProviderProductSyncResult {
  return {
    totalFetched: 0,
    created: 0,
    updated: 0,
    cardsSyncedFail: [],
    cardsSyncedFailCount: 0,
    cardsSynced: 0,
    pagesFetched: 0,
    unmappedCountryCodes: [],
    createdProductCodes: [],
    changedProducts: [],
  };
}
