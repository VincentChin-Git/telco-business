import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ListEsimProductsQuery, UpdateEsimProductRequest } from '@telco/shared';

import { esimProductApi } from './esim-product.api';

export const esimProductQueryKeys = {
  all: ['esim-products'] as const,

  lists: () => [...esimProductQueryKeys.all, 'list'] as const,
  list: (query: ListEsimProductsQuery) => [...esimProductQueryKeys.lists(), query] as const,

  details: () => [...esimProductQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...esimProductQueryKeys.details(), id] as const,
};

export function useEsimProducts(query: ListEsimProductsQuery) {
  return useQuery({
    queryKey: esimProductQueryKeys.list(query),
    queryFn: () => esimProductApi.list(query),
  });
}

export function useEsimProduct(id: string) {
  return useQuery({
    queryKey: esimProductQueryKeys.detail(id),
    queryFn: () => esimProductApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useUpdateEsimProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateEsimProductRequest }) =>
      esimProductApi.update(id, payload),

    onSuccess: async (_response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: esimProductQueryKeys.lists(),
        }),
        queryClient.invalidateQueries({
          queryKey: esimProductQueryKeys.detail(variables.id),
        }),
      ]);
    },
  });
}
