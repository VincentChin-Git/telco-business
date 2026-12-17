export interface ProviderTokenRequest {
  accountId: string;
  secret: string;
}

export interface ProviderRefreshTokenRequest {
  accountId: string;
  accessToken: string;
}

export interface ProviderTokenResponse {
  accessToken: string;
  expires: number;
}
