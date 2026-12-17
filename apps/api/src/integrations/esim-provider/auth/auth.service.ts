import { ESIM_PROVIDER } from '@/constants';
import { redisClient } from '@/lib';

import { esimProviderAuthClient as authClient } from './auth.client.js';

export class EsimProviderAuthService {
  private pendingTokenRequest: Promise<string> | null = null;

  constructor(
    private readonly accountId: string | undefined,
    private readonly secret: string | undefined,
    private readonly tokenKey: string = `${ESIM_PROVIDER.TOKEN.REDIS_KEY_PREFIX}:access-token`,
  ) {
    if (!accountId || !secret) {
      throw new Error("esim provider's configuration is missing.");
    }
  }

  async getAccessToken(): Promise<string> {
    // 1. Check Redis first.
    const cachedToken = await redisClient.get(this.tokenKey);

    if (cachedToken) {
      return cachedToken;
    }

    // 2. Prevent duplicate requests within this API process.
    if (this.pendingTokenRequest) {
      return await this.pendingTokenRequest;
    }

    this.pendingTokenRequest = this.acquireAndCacheToken();

    try {
      return await this.pendingTokenRequest;
    } finally {
      this.pendingTokenRequest = null;
    }
  }

  private async acquireAndCacheToken(): Promise<string> {
    // 1. Check again in case another request populated Redis.
    const cachedToken = await redisClient.get(this.tokenKey);

    if (cachedToken) {
      return cachedToken;
    }

    // 2. Acquire a new provider token.
    const token = await authClient.getToken({
      accountId: this.accountId!,
      secret: this.secret!,
    });

    // 3. Calculate Redis TTL
    // Note: set token to be expired in Redis
    const ttl = Math.max(1, token.expires - ESIM_PROVIDER.TOKEN.REDIS_TTL_BUFFER_SECONDS);

    // 4. Store token with automatic expiration.
    await redisClient.set(this.tokenKey, token.accessToken, {
      EX: ttl,
    });

    return token.accessToken;
  }
}

export const esimProviderAuthService = new EsimProviderAuthService(
  process.env.ESIM_PROVIDER_ACCOUNT_ID,
  process.env.ESIM_PROVIDER_SECRET,
);
