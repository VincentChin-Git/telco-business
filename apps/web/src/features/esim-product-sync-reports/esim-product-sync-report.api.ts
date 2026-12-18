import {
  getEsimProductSyncReportResponseSchema,
  listEsimProductSyncReportsResponseSchema,
  type GetEsimProductSyncReportParams,
  type GetEsimProductSyncReportResponse,
  type ListEsimProductSyncReportsQuery,
  type ListEsimProductSyncReportsResponse,
} from '@telco/shared';

import { apiClient } from '@/lib/api-client';

const ENDPOINT = '/esim-product-sync-reports';

export const esimProductSyncReportApi = {
  list: async (
    params: ListEsimProductSyncReportsQuery,
  ): Promise<ListEsimProductSyncReportsResponse> => {
    const { data } = await apiClient.get(ENDPOINT, { params });

    return listEsimProductSyncReportsResponseSchema.parse(data);
  },

  getById: async (
    params: GetEsimProductSyncReportParams,
  ): Promise<GetEsimProductSyncReportResponse['data']> => {
    const { data } = await apiClient.get(`${ENDPOINT}/${params.id}`);

    return getEsimProductSyncReportResponseSchema.parse(data).data;
  },
};
