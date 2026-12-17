export interface ProviderAccountBalanceInfo {
  currency: string;
  settlementType: string;
  accountList: ProviderAccountBalance[];
}

export interface ProviderAccountBalance {
  type: string;
  status: string;
  balance: string;
}
