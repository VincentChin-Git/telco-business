export interface ProviderResponse<T> {
  code: string;
  msg: string;
  subCode: string;
  subMsg: string;
  data: T;
}

export interface ProviderPaginationRequest {
  pageNum: number;
  pageSize: number;
}

export interface ProviderPaginationResponse<T> {
  total: number;
  list: T[];
}

export interface ProviderTimestampRange {
  createdStartTime?: string;
  createdEndTime?: string;
}
