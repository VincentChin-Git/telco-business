import {
  getEsimProductResponseSchema,
  listEsimProductsResponseSchema,
  updateEsimProductResponseSchema,
  type EsimProductResponse,
  type GetEsimProductResponse,
  type ListEsimProductsQuery,
  type ListEsimProductsResponse,
  type UpdateEsimProductRequest,
} from '@telco/shared';

import { apiClient } from '@/lib';

const ENDPOINT = '/esim-products';

export const esimProductApi = {
  async list(params: ListEsimProductsQuery): Promise<ListEsimProductsResponse> {
    const { data } = await apiClient.get(ENDPOINT, { params });

    return listEsimProductsResponseSchema.parse(data);
  },

  async getById(id: string): Promise<GetEsimProductResponse['data']> {
    const { data } = await apiClient.get(`${ENDPOINT}/${id}`);

    return getEsimProductResponseSchema.parse(data).data;
  },

  async update(id: string, payload: UpdateEsimProductRequest): Promise<EsimProductResponse> {
    const { data } = await apiClient.put(`${ENDPOINT}/${id}`, payload);

    return updateEsimProductResponseSchema.parse(data).data;
  },
};
