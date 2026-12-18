import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  CreateCurrencyRequest,
  ListCurrencyQuery,
  UpdateCurrencyRequest,
} from '@telco/shared';

import { currencyApi } from './currency.api';

export const currencyKeys = {
  all: ['currencies'] as const,
  lists: () => [...currencyKeys.all, 'list'] as const,
  list: (query: ListCurrencyQuery) => [...currencyKeys.lists(), query] as const,
};

export function useCurrencies(query: ListCurrencyQuery, enabled: boolean = true) {
  return useQuery({
    queryKey: currencyKeys.list(query),
    queryFn: () => currencyApi.list(query),
    enabled,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: true,
  });
}

export function useCreateCurrency() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateCurrencyRequest) => currencyApi.create(request),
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
    mutationFn: (request: UpdateCurrencyRequest) => currencyApi.update(request),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: currencyKeys.all,
      });
    },
  });
}
