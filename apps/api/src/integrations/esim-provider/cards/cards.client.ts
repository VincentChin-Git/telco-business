import { ESIM_PROVIDER_ENDPOINTS } from '@/constants';
import type { ProviderCardRequest, ProviderCardResponse } from '@/types';

import { esimProviderAuthenticatedClient } from '../authenticated.client';

export class EsimProviderCardClient {
  async detail(request: ProviderCardRequest): Promise<ProviderCardResponse> {
    return esimProviderAuthenticatedClient.post<ProviderCardResponse>(
      ESIM_PROVIDER_ENDPOINTS.CARD.DETAIL,
      request,
    );
  }
}

export const esimProviderCardClient = new EsimProviderCardClient();
