import {
  createCurrencyRequestSchema,
  createCurrencyResponseSchema,
  listCurrencyResponseSchema,
  updateCurrencyRequestSchema,
  updateCurrencyResponseSchema,
  type CreateCurrencyRequest,
  type CurrencyResponse,
  type ListCurrencyQuery,
  type ListCurrencyResponse,
  type UpdateCurrencyRequest,
} from '@telco/shared';

import { apiClient } from '@/lib';

const ENDPOINT = '/currencies';

export const currencyApi = {
  async list(params: ListCurrencyQuery): Promise<ListCurrencyResponse> {
    const { data } = await apiClient.get(ENDPOINT, {
      params,
    });

    return listCurrencyResponseSchema.parse(data);
  },

  async create(request: CreateCurrencyRequest): Promise<CurrencyResponse> {
    const payload = createCurrencyRequestSchema.parse(request);

    const { data } = await apiClient.post(ENDPOINT, payload);

    return createCurrencyResponseSchema.parse(data).data;
  },

  async update(request: UpdateCurrencyRequest): Promise<CurrencyResponse> {
    const payload = updateCurrencyRequestSchema.parse(request);

    const { data } = await apiClient.put(ENDPOINT, payload);

    return updateCurrencyResponseSchema.parse(data).data;
  },
};
