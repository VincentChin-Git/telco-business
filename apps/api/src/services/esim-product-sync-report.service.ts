import { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib';

import type {
  EsimProductSyncReportResponse,
  GetEsimProductSyncReportParams,
  GetEsimProductSyncReportResponse,
  ListEsimProductSyncReportsQuery,
  ListEsimProductSyncReportsResponse,
} from '@telco/shared';

import {
  esimProductSyncReportStatusSchema,
  providerCardFailInfoSchema,
  providerProductSyncChangeSchema,
} from '@telco/shared';
import z from 'zod';

type EsimProductSyncReportRecord = Prisma.EsimProductSyncReportGetPayload<object>;

export class EsimProductSyncReportService {
  private normalizeReport(report: EsimProductSyncReportRecord): EsimProductSyncReportResponse {
    return {
      id: report.id,

      // Sync statistics
      totalFetched: report.totalFetched,
      created: report.created,
      updated: report.updated,
      cardsSynced: report.cardsSynced,
      cardsSyncedFailCount: report.cardsSyncedFailCount,
      pagesFetched: report.pagesFetched,

      // Sync details
      cardsSyncedFail: z.array(providerCardFailInfoSchema).parse(report.cardsSyncedFail),
      unmappedCountryCodes: report.unmappedCountryCodes,
      createdProductCodes: report.createdProductCodes,
      changedProducts: z.array(providerProductSyncChangeSchema).parse(report.changedProducts),

      // Execution information
      startedAt: report.startedAt.toISOString(),
      completedAt: report.completedAt?.toISOString() ?? null,
      durationMs: report.durationMs,
      status: esimProductSyncReportStatusSchema.parse(report.status),
      errorMessage: report.errorMessage,

      // Timestamp
      createdAt: report.createdAt.toISOString(),
    };
  }

  async listReports(
    query: ListEsimProductSyncReportsQuery,
  ): Promise<ListEsimProductSyncReportsResponse> {
    const { page, pageSize, status } = query;

    const where: Prisma.EsimProductSyncReportWhereInput = {
      ...(status && { status }),
    };

    const [reports, total] = await prisma.$transaction([
      prisma.esimProductSyncReport.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.esimProductSyncReport.count({ where }),
    ]);

    return {
      data: reports.map((report) => this.normalizeReport(report)),
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getById(query: GetEsimProductSyncReportParams): Promise<GetEsimProductSyncReportResponse> {
    const report = await prisma.esimProductSyncReport.findUnique({
      where: query,
    });

    return {
      data: report ? this.normalizeReport(report) : null,
    };
  }
}

export const esimProductSyncReportService = new EsimProductSyncReportService();
