require('dotenv').config();

module.exports = {
  LIMIT: 10,
  PAGE: 1,
  SQL: {
    SORT: ['ASC', 'DESC']
  },
  HTTP: {
    CREATED: 201,
    OK: 200,
    ACCEPTED: 202,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
  },
  MORGAN_FORMAT: {
    DEV: '[:date[clf]] :remote-addr :remote-user \x1b[36m:method \x1b[36m:url \x1b[33m:status \x1b[32m:response-time\x1b[36m(ms)\x1b[0m',
    PROD: '[:date[clf]] :remote-addr :remote-user :method :url :status :response-time(ms)'
  },
  MODEL_PROPERTIES: {
    TABLES: {
      EMAIL_LOGS: 'email_logs',
      USERS: 'mst_users'
    },
    PRIMARY_KEY: {
      EMAIL_LOGS: 'id',
      USERS: 'users_id'
    }
  },
  EXCHANGES: {
    EMAIL: 'email_exchange'
  },
  QUEUE: {
    EMAIL: 'email_queue'
  },
  EMAIL_STATUS: {
    PENDING: 'pending',
    SENT: 'sent',
    FAILED: 'failed',
    RETRYING: 'retrying'
  },
  EMAIL_PRIORITY: {
    LOW: 'low',
    NORMAL: 'normal',
    HIGH: 'high'
  },
  EMAIL_CONFIG: {
    MAX_RETRIES: 3,
    RETRY_DELAY: 5000, // 5 seconds
    BATCH_SIZE: 100,
    PROCESSING_TIMEOUT: 30000 // 30 seconds
  },
  APP_INFO: {
    LOGO: process?.env?.LOGO_URL,
    EMAIL_CS: process?.env?.EMAIL_CS ?? 'cs@yourcompany.com',
    PHONE_CS: process?.env?.PHONE_CS ?? '0811-9009404',
    WEB_INFO: process?.env?.WEB_INFO,
    COMPANY_NAME: process?.env?.APP_NAME ?? 'Express Boilerplate',
    COMPANY_ADDRESS: process?.env?.COMPANY_ADDRESS ?? 'Your Company Address'
  },
  ENUM: {
    Y: 'Y',
    N: 'N'
  },
  ROLE: {
    ADMIN: 'admin',
    CUSTOMER_BUYER: 'customer-buyer',
    CLIENT_SELLER: 'client-seller',
    AUCTION: ['auction-officer']
  },
  LAST_DATE_EXISTING: (process.env.LAST_DATE_EXISTING || '2024-12-31').toString()
}
