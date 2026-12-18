import { ProviderResponse } from './common';

export interface ProviderCardInfo {
  cardType: string;
  timeZone: string;
  renewFlag: boolean;
  supportGetUsage: boolean;
  renewCount: number;
}

export interface ProviderCardRequest {
  cardType: string;
}

export type ProviderCardResponse = ProviderResponse<ProviderCardInfo>;

export interface ProviderCardSyncResult {
  cardsSyncedFail: ProviderCardFailInfo[];
  cardsSynced: ProviderCardInfo[];
}

export interface ProviderCardFailInfo {
  cardType: string;
  error: string;
}
