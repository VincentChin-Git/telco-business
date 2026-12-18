import { useQuery } from '@tanstack/react-query';
import type {
  GetEsimProductSyncReportParams,
  ListEsimProductSyncReportsQuery,
} from '@telco/shared';

import { esimProductSyncReportApi } from './esim-product-sync-report.api';

export const esimProductSyncReportQueryKeys = {
  all: ['esim-product-sync-reports'] as const,

  lists: () => [...esimProductSyncReportQueryKeys.all, 'list'] as const,

  list: (params: ListEsimProductSyncReportsQuery) =>
    [...esimProductSyncReportQueryKeys.lists(), params] as const,

  details: () => [...esimProductSyncReportQueryKeys.all, 'detail'] as const,

  detail: (params: GetEsimProductSyncReportParams) =>
    [...esimProductSyncReportQueryKeys.details(), params.id] as const,
};

export const useEsimProductSyncReports = (params: ListEsimProductSyncReportsQuery) =>
  useQuery({
    queryKey: esimProductSyncReportQueryKeys.list(params),
    queryFn: () => esimProductSyncReportApi.list(params),
  });

export const useEsimProductSyncReport = (params: GetEsimProductSyncReportParams) =>
  useQuery({
    queryKey: esimProductSyncReportQueryKeys.detail(params),
    queryFn: () => esimProductSyncReportApi.getById(params),
    enabled: Boolean(params.id),
  });
