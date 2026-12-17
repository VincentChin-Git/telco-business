import type { ProviderProfileState } from './enums';

export interface ProviderProfileRequest {
  iccid: string;
}

export interface ProviderProfileInfo {
  iccid: string;
  eid: string;
  imsi: string;
  state: ProviderProfileState;

  installDevice: string;
  installCount: string;
  installTime: string;
  updateTime: string;
}
