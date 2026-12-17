export interface ProviderCardRequest {
  cardType: string;
}

export interface ProviderCardInfo {
  cardType: string;
  timeZone: string;
  renewFlag: boolean;
  supportGetUsage: boolean;
  renewCount: number;
}
