import type { ProviderOrderType, ProviderProfileState, ProviderOrderStatus } from './enums';

export type ProviderWebhookEventType = 1 | 4 | 5;

export interface ProviderWebhookBase {
  code: string;
  msg: string;
  timestamp: string;
  sign: string;
}

export interface ProviderWebhookOrderInfo {
  orderNo: string;
  channelOrderNo: string;
  iccid: string;
  qrCode: string;
  imsi: string;
  msisdn: string;
  latestActivationTime: string;
  createdTime: string;
  orderType: ProviderOrderType;
}

export interface ProviderWebhookOrderCreatedData {
  eventType: 1;
  businessType: 'ESIM';
  idempotencyKey: string;
  orderInfo: ProviderWebhookOrderInfo;
}

export interface ProviderWebhookProfileChangedItem {
  iccid: string;
  state: ProviderProfileState;
  installDevice: string;
  installCount: string;
  installTime: string;
  updateTime: string;
  iccidOrderList: string[];
}

export interface ProviderWebhookProfileChangedData {
  eventType: 4;
  businessType: 'ESIM';
  data: ProviderWebhookProfileChangedItem[];
}

export interface ProviderWebhookOrderStatusChangedItem {
  orderNo: string;
  channelOrderNo: string;
  iccid: string;
  orderStatus: ProviderOrderStatus;
  statusChangeTime: string;
}

export interface ProviderWebhookOrderStatusChangedData {
  eventType: 5;
  businessType: 'ESIM';
  data: ProviderWebhookOrderStatusChangedItem[];
}

export type ProviderWebhookData =
  | ProviderWebhookOrderCreatedData
  | ProviderWebhookProfileChangedData
  | ProviderWebhookOrderStatusChangedData;

export type ProviderWebhookPayload = ProviderWebhookBase & {
  data: ProviderWebhookData;
};
