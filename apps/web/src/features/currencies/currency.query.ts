import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  CreateCurrencyRequest,
  ListCurrencyQuery,
  UpdateCurrencyRequest,
} from '@telco/shared';

import { createCurrency, listCurrencies, updateCurrency } from './currency.api';

export const currencyKeys = {
  all: ['currencies'] as const,
  list: (query: ListCurrencyQuery) => [...currencyKeys.all, 'list', query] as const,
};

export function useCurrencies(query: ListCurrencyQuery) {
  return useQuery({
    queryKey: currencyKeys.list(query),
    queryFn: () => listCurrencies(query),
  });
}

export function useCreateCurrency() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCurrencyRequest) => createCurrency(request),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: currencyKeys.all,
      });
    },
  });
}

export function useUpdateCurrency() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCurrencyRequest) => updateCurrency(request),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: currencyKeys.all,
      });
    },
  });
}
