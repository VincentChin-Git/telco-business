import { ESIM_PROVIDER, ESIM_PROVIDER_RESPONSE_CODE } from '@/constants';
import type { ProviderResponse } from '@/types';

export class EsimProviderApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly subCode: string,
    public readonly subMsg: string,
    public readonly httpStatus?: number,
  ) {
    super(message);
    this.name = 'EsimProviderApiError';
  }
}

export class EsimProviderClient {
  private readonly baseUrl: string;

  constructor(baseUrl = ESIM_PROVIDER.BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async post<TData>(endpoint: string, body: unknown, accessToken?: string): Promise<TData> {
    const headers: Record<string, string> = {
      'Content-Type': ESIM_PROVIDER.HEADERS.CONTENT_TYPE,
    };

    if (accessToken) {
      headers.Authorization = `${ESIM_PROVIDER.HEADERS.AUTHORIZATION_PREFIX} ${accessToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: ESIM_PROVIDER.HTTP_METHOD,
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });

    let result: ProviderResponse<TData>;

    try {
      result = (await response.json()) as ProviderResponse<TData>;
    } catch {
      throw new Error(`eSIM provider returned an invalid JSON response (HTTP ${response.status})`);
    }

    if (!response.ok || result.code !== ESIM_PROVIDER_RESPONSE_CODE.SUCCESS) {
      throw new EsimProviderApiError(
        result.msg || 'eSIM provider request failed',
        result.code,
        result.subCode,
        result.subMsg,
        response.status,
      );
    }

    return result.data;
  }
}

export const esimProviderClient = new EsimProviderClient();
