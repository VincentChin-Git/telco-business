export const ESIM_PROVIDER = {
  BASE_URL: 'https://provider.example.com/openapi',

  HTTP_METHOD: 'POST',

  HEADERS: {
    CONTENT_TYPE: 'application/json;charset=UTF-8',
    AUTHORIZATION_PREFIX: 'Bearer',
  },

  DATE_FORMAT: "yyyy-MM-dd'T'HH:mm:ss'Z'",

  CURRENCY: 'USD',

  PAGINATION: {
    MIN_PAGE_NUM: 1,
    MAX_PAGE_SIZE: 100,
  },

  WEBHOOK: {
    ACK_TIMEOUT_MS: 10_000,
    ACK_RESPONSE: {
      CODE: '0000',
      MESSAGE: 'success',
    },
    RETRY: {
      ORDER_CREATED_INTERVAL_MS: 5_000,
      ORDER_CREATED_DURATION_MS: 2 * 60 * 60 * 1_000,
      STATUS_EVENT_DELAYS_MS: [30_000, 60_000, 600_000],
    },
  },

  TOKEN: {
    REDIS_KEY_PREFIX: 'integrations:esim-provider',
    REDIS_TTL_BUFFER_SECONDS: 60,
  },
} as const;

// API endpoints
export const ESIM_PROVIDER_ENDPOINTS = {
  AUTH: {
    GET_TOKEN: '/oauth/token',
    REFRESH_TOKEN: '/oauth/refreshToken',
  },

  PRODUCTS: {
    LIST: '/eSIMApi/v2/products/list',
    DETAIL: '/eSIMApi/v2/products/detail',
  },

  CARD: {
    DETAIL: '/eSIMApi/v2/card',
  },

  ORDERS: {
    CREATE: '/eSIMApi/v2/order/create',
    FIND: '/eSIMApi/v2/order/orders',
    LIST: '/eSIMApi/v2/order/list',
    USAGE: '/eSIMApi/v2/order/usage',
    TERMINATE: '/eSIMApi/v2/order/terminate',
  },

  PROFILE: {
    DETAIL: '/eSIMApi/v2/iccid/profile',
  },

  ACCOUNT: {
    BALANCE: '/eSIMApi/v2/account/balance',
  },
} as const;

// Endpoint QPS limits
export const ESIM_PROVIDER_QPS = {
  PRODUCTS_LIST: 30,
  PRODUCTS_DETAIL: 50,
  CARD_DETAIL: 50,
  ORDERS_FIND: 50,
  ORDERS_LIST: 80,
  ORDERS_USAGE: 50,
  PROFILE_DETAIL: 50,
  ORDERS_TERMINATE: 50,
  ACCOUNT_BALANCE: 50,
} as const;

// Product types
export const ESIM_PROVIDER_PRODUCT_TYPE = {
  DAILY_PACK: 'DAILY_PACK',
  DATA_PACK: 'DATA_PACK',
} as const;

// Activation types
export const ESIM_PROVIDER_ACTIVATION_TYPE = {
  AUTO_ACTIVATE: 'AUTO_ACTIVATE',
  ACTIVATE_ON_ORDER: 'ACTIVATE_ON_ORDER',
} as const;

// Period types
export const ESIM_PROVIDER_PERIOD_TYPE = {
  HOURS_24: 0,
  CALENDAR_DAYS: 1,
} as const;

// Order types
export const ESIM_PROVIDER_ORDER_TYPE = {
  DAILY: 'DAILY',
  DAYPASS: 'DAYPASS',
  MULTIPLEMONTHS_AUTO: 'MULTIPLEMONTHS_AUTO',
  MULTIPLEMONTHS: 'MULTIPLEMONTHS',
} as const;

// Order statuses
export const ESIM_PROVIDER_ORDER_STATUS = {
  NOT_ACTIVE: 'NOTACTIVE',
  ACTIVATED: 'ACTIVATED',
  IN_USE: 'INUSE',
  USED: 'USED',
  EXPIRED: 'EXPIRED',
  ABANDON: 'ABANDON',
  TERMINATION: 'TERMINATION',
} as const;

// Profile statuses
export const ESIM_PROVIDER_PROFILE_STATUS = {
  UNGENERATED: 'ungenerated',
  FAILED: 'failed',
  NO_DOWNLOAD: 'nodownload',
  DOWNLOADED: 'downloaded',
  DOWNLOAD_FAILED: 'downloadfail',
  ACTIVATED: 'activated',
  DISABLED: 'disabled',
  DELETED: 'deleted',
  UNAVAILABLE: 'unavailable',
} as const;

// eSIM profile states
export const ESIM_PROVIDER_PROFILE_STATE = {
  RELEASED: 'Released',
  DOWNLOADED: 'Downloaded',
  INSTALLED: 'Installed',
  ENABLED: 'Enabled',
  DISABLED: 'Disabled',
  DELETED: 'Deleted',
  ERROR: 'Error',
  UNAVAILABLE: 'Unavailable',
} as const;

// Data units
export const ESIM_PROVIDER_DATA_UNIT = {
  GB: 'GB',
  MB: 'MB',
} as const;

// Data limitation indicators
export const ESIM_PROVIDER_DATA_LIMITED = {
  YES: 'Y',
  NO: 'N',
} as const;

// Supported languages
export const ESIM_PROVIDER_LANGUAGE = {
  ENGLISH: 'en',
  SIMPLIFIED_CHINESE: 'zh-CN',
  JAPANESE: 'ja-JP',
} as const;

// Webhook event types
export const ESIM_PROVIDER_WEBHOOK_EVENT = {
  ORDER_CREATED: 1,
  PROFILE_CHANGED: 4,
  ORDER_STATUS_CHANGED: 5,
} as const;

// Webhook business type
export const ESIM_PROVIDER_WEBHOOK_BUSINESS_TYPE = {
  ESIM: 'ESIM',
} as const;

// API response codes
export const ESIM_PROVIDER_RESPONSE_CODE = {
  SUCCESS: '0000',

  INVALID_PARAMETER: '1003',
  INVALID_PAGINATION: '1004',

  SERVICE_UNAVAILABLE: '2000',
  NO_PERMISSION: '2001',
  INVALID_OR_EXPIRED_TOKEN: '2003',
  UNKNOWN_TOKEN: '2004',

  TOO_MANY_REQUESTS: '0429',
  BUSINESS_PROCESSING_FAILED: '5000',
} as const;

// Product-specific business error codes
export const ESIM_PROVIDER_PRODUCT_ERROR = {
  PRODUCT_NOT_FOUND: '4001',
  PRODUCT_NOT_ON_SALE: '4002',
} as const;

// Order-specific business error codes
export const ESIM_PROVIDER_ORDER_ERROR = {
  PRODUCT_NOT_FOUND: '4001',
  NO_PRICE_CONFIGURED: '4009',
  INSUFFICIENT_BALANCE: '4010',
  PRODUCT_NOT_VISIBLE: '4013',
  IDEMPOTENCY_KEY_PROCESSING: '5000',
  CURRENCY_NOT_CONFIGURED: '5013',
  MISSING_SEARCH_PARAMETERS: '5032',
  INVALID_CREATED_TIME_RANGE: '5037',
  ORDER_NOT_FOUND: '5002',
  UNSUPPORTED_USAGE_REPORTING: '5005',
  USAGE_CALCULATING: '4068',
  TERMINATION_UNSUPPORTED: '6001',
  INVALID_TERMINATION_STATUS: '5003',
  ICCID_ORDER_MISMATCH: '5001',
} as const;

// Webhook order issuance error codes
export const ESIM_PROVIDER_WEBHOOK_ERROR = {
  NO_CARD_AVAILABLE: '5044',
  INSUFFICIENT_BALANCE: '4010',
  NO_PRICE_CONFIGURED: '4009',
  PRODUCT_NOT_VISIBLE: '4013',
  PROVIDER_ERROR: '4000',
} as const;
