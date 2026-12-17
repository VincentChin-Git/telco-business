import { ESIM_PROVIDER_ENDPOINTS } from '@/constants';
import type {
  ProviderRefreshTokenRequest,
  ProviderTokenRequest,
  ProviderTokenResponse,
} from '@/types';

import { esimProviderClient } from '../esim-provider.client.js';

export class EsimProviderAuthClient {
  async getToken(request: ProviderTokenRequest): Promise<ProviderTokenResponse> {
    return esimProviderClient.post<ProviderTokenResponse>(
      ESIM_PROVIDER_ENDPOINTS.AUTH.GET_TOKEN,
      request,
    );
  }

  async refreshToken(request: ProviderRefreshTokenRequest): Promise<ProviderTokenResponse> {
    return esimProviderClient.post<ProviderTokenResponse>(
      ESIM_PROVIDER_ENDPOINTS.AUTH.REFRESH_TOKEN,
      request,
      request.accessToken,
    );
  }
}

export const esimProviderAuthClient = new EsimProviderAuthClient();
