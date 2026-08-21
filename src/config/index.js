import 'dotenv/config';

const config = {
  port: Number(process.env.PORT || 3000),

  courierTimeout: Number(
    process.env.COURIER_TIMEOUT || 10000
  ),

  courierRetryCount: Number(
    process.env.COURIER_RETRY_COUNT || 3
  ),

  urbanebolt: {
    baseUrl: process.env.URBANEBOLT_BASE_URL,

    username: process.env.URBANEBOLT_USERNAME,

    password: process.env.URBANEBOLT_PASSWORD,

    timeout: Number(
      process.env.COURIER_TIMEOUT || 10000
    )
  },

  redis: {
    host: process.env.REDIS_HOST || "localhost",

    port: Number(
      process.env.REDIS_PORT || 6379
    )
  }
};

export default config;