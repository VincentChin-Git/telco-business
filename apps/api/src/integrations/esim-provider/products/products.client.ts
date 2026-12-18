import { ESIM_PROVIDER, ESIM_PROVIDER_ENDPOINTS } from '@/constants';
import type {
  ProviderProductDetailRequest,
  ProviderProductInfo,
  ProviderProductListRequest,
  ProviderProductListResponse,
} from '@/types';

import { esimProviderAuthenticatedClient } from '../authenticated.client';

export class EsimProviderProductsClient {
  async list(request: ProviderProductListRequest): Promise<ProviderProductListResponse> {
    const { pageNum, pageSize } = request;

    if (!Number.isInteger(pageNum) || pageNum < ESIM_PROVIDER.PAGINATION.MIN_PAGE_NUM) {
      throw new RangeError('Provider pageNum must be at least 1.');
    }

    if (
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > ESIM_PROVIDER.PAGINATION.MAX_PAGE_SIZE
    ) {
      throw new RangeError(
        `Provider pageSize must be between 1 and ${ESIM_PROVIDER.PAGINATION.MAX_PAGE_SIZE}.`,
      );
    }

    return esimProviderAuthenticatedClient.post<ProviderProductListResponse>(
      ESIM_PROVIDER_ENDPOINTS.PRODUCTS.LIST,
      request,
    );
  }

  async detail(request: ProviderProductDetailRequest): Promise<ProviderProductInfo> {
    return esimProviderAuthenticatedClient.post<ProviderProductInfo>(
      ESIM_PROVIDER_ENDPOINTS.PRODUCTS.DETAIL,
      request,
    );
  }
}

export const esimProviderProductsClient = new EsimProviderProductsClient();
