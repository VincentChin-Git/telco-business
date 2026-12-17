import type {
  ProviderLanguage,
  ProviderOrderStatus,
  ProviderOrderType,
  ProviderProfileStatus,
} from './enums';
import type {
  ProviderPaginationRequest,
  ProviderPaginationResponse,
  ProviderTimestampRange,
} from './common';

export interface ProviderCreateOrderRequest {
  productCode: string;
  channelOrderNo: string;
  idempotencyKey: string;
  startDate?: string;
  email?: string;
}

export interface ProviderCreateOrderResponse {
  orderNo: string;
}

export interface ProviderFindOrdersRequest {
  orderNo?: string;
  iccid?: string;
  channelOrderNo?: string;
  lang?: ProviderLanguage;
}

export interface ProviderOrderCardInfo {
  iccid: string;
  imsi: string;
  msisdn: string;
}

export interface ProviderOrderInfo {
  orderNo: string;
  channelOrderNo: string;
  productCode: string;
  productName: string;
  orderType: ProviderOrderType;
  orderStatus: ProviderOrderStatus;
  profileStatus: ProviderProfileStatus;

  activatedStartTime: string;
  activatedEndTime: string;
  latestActivationTime: string;
  createdTime: string;

  qrCode: string;
  cardInfo: ProviderOrderCardInfo;
}

export interface ProviderFindOrdersResponse {
  list: ProviderOrderInfo[];
}

export interface ProviderOrderListRequest
  extends ProviderPaginationRequest, ProviderTimestampRange {
  orderStatus?: ProviderOrderStatus;
  orderTypeList?: ProviderOrderType[];
}

export type ProviderOrderListResponse = ProviderPaginationResponse<ProviderOrderInfo>;

export interface ProviderOrderUsageRequest {
  orderNo: string;
}

export interface ProviderOrderUsageResponse {
  dataTotal?: string;
  dataUsage: string;
  dataResidual?: string;
  refuelingTotal: string;
  qtaConsumption: string;
}

export interface ProviderTerminateOrderRequest {
  orderNo: string;
  iccid: string;
}
