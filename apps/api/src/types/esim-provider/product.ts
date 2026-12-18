import { ProviderCardFailInfo } from './card';
import type { ProviderPaginationResponse } from './common';
import type {
  ProviderActivationType,
  ProviderDataUnit,
  ProviderLanguage,
  ProviderPeriodType,
  ProviderProductType,
} from './enums';

export interface ProviderProductInfo {
  productCode: string;
  productName: string;
  productType: ProviderProductType;

  countryCodeList: string[];
  mccList?: string[];

  netPrice: number;

  periodType?: ProviderPeriodType;
  usagePeriod: number;
  validityPeriod: number;

  dataLimited: 'Y' | 'N';
  dataTotal?: number;

  dataUnit?: ProviderDataUnit;

  highSpeed?: string;
  limitSpeed?: string;

  activeType: ProviderActivationType;
  ruleDesc: string;

  cardType?: string;
  lastModifiedTime?: string;
}

export interface ProviderProductListRequest {
  pageNum: number;
  pageSize: number;
  productType?: ProviderProductType;
  cardType?: string;
  usagePeriod?: number;
  periodType?: ProviderPeriodType;
  lang?: ProviderLanguage;
}

export type ProviderProductListResponse = ProviderPaginationResponse<ProviderProductInfo>;

export interface ProviderProductDetailRequest {
  productCode: string;
  lang?: ProviderLanguage;
}

export interface ProviderProductFieldChange {
  old: unknown;
  new: unknown;
}

export interface ProviderProductSyncChange {
  productCode: string;
  productName: string;
  changes: Record<string, ProviderProductFieldChange>;
}

export interface ProviderProductSyncResult {
  totalFetched: number;
  created: number;
  updated: number;
  cardsSyncedFail: ProviderCardFailInfo[];
  cardsSyncedFailCount: number;
  cardsSynced: number;
  pagesFetched: number;
  unmappedCountryCodes: string[];
  createdProductCodes: string[];
  changedProducts: ProviderProductSyncChange[];
}
