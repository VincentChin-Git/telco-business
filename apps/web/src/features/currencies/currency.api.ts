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

export async function listCurrencies(query: ListCurrencyQuery): Promise<ListCurrencyResponse> {
  const { data } = await apiClient.get('/currencies', {
    params: query,
  });

  return listCurrencyResponseSchema.parse(data);
}

export async function createCurrency(request: CreateCurrencyRequest): Promise<CurrencyResponse> {
  const payload = createCurrencyRequestSchema.parse(request);

  const { data } = await apiClient.post('/currencies', payload);

  return createCurrencyResponseSchema.parse(data).data;
}

export async function updateCurrency(request: UpdateCurrencyRequest): Promise<CurrencyResponse> {
  const payload = updateCurrencyRequestSchema.parse(request);

  const { data } = await apiClient.put('/currencies', payload);

  return updateCurrencyResponseSchema.parse(data).data;
}
