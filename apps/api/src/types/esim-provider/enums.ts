export type ProviderProductType = 'DAILY_PACK' | 'DATA_PACK';

export type ProviderActivationType = 'AUTO_ACTIVATE' | 'ACTIVATE_ON_ORDER';

export type ProviderOrderType = 'DAILY' | 'DAYPASS' | 'MULTIPLEMONTHS_AUTO' | 'MULTIPLEMONTHS';

export type ProviderOrderStatus =
  'NOTACTIVE' | 'ACTIVATED' | 'INUSE' | 'USED' | 'EXPIRED' | 'ABANDON' | 'TERMINATION';

export type ProviderProfileStatus =
  | 'ungenerated'
  | 'failed'
  | 'nodownload'
  | 'downloaded'
  | 'downloadfail'
  | 'activated'
  | 'disabled'
  | 'deleted'
  | 'unavailable';

export type ProviderProfileState =
  | 'Released'
  | 'Downloaded'
  | 'Installed'
  | 'Enabled'
  | 'Disabled'
  | 'Deleted'
  | 'Error'
  | 'Unavailable';

export type ProviderLanguage = 'en' | 'zh-CN' | 'ja-JP';

export type ProviderDataUnit = 'GB' | 'MB';

export type ProviderPeriodType = 0 | 1;
