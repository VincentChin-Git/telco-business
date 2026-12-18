import { esimProviderAuthService } from './auth/auth.service.js';
import { esimProviderClient } from './esim-provider.client.js';

export class EsimProviderAuthenticatedClient {
  async post<TData>(endpoint: string, payload: unknown): Promise<TData> {
    const accessToken = await esimProviderAuthService.getAccessToken();

    return esimProviderClient.post<TData>(endpoint, payload, accessToken);
  }
}

export const esimProviderAuthenticatedClient = new EsimProviderAuthenticatedClient();
