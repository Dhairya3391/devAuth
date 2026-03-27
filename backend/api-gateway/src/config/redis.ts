import { config } from "@devauth/shared-utils";

export const redisConfig = config.redis;

const buildRedisUrl = () => {
  if (redisConfig.url) {
    return redisConfig.url;
  }

  const credentials = redisConfig.password
    ? `:${encodeURIComponent(redisConfig.password)}@`
    : "";
  const databasePath = redisConfig.db ? `/${redisConfig.db}` : "";
  return `redis://${credentials}${redisConfig.host}:${redisConfig.port}${databasePath}`;
};

export const redisUrl = process.env.REDIS_URL || buildRedisUrl();
