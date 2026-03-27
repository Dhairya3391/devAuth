export interface ServiceConfig {
  name: string;
  version: string;
  port: number;
  environment: "development" | "staging" | "production";
  logLevel: string;
}

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl: boolean;
  schema: string;
  url?: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  url?: string;
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message: string;
  standardHeaders: boolean;
  legacyHeaders: boolean;
}

export interface QueueConfig {
  concurrency: number;
  removeOnComplete: boolean;
  removeOnFail: boolean;
  attempts: number;
  backoff: {
    type: string;
    delay: number;
  };
}

export interface AppConfig {
  service: ServiceConfig;
  database: DatabaseConfig;
  redis: RedisConfig;
  jwt: JwtConfig;
  rateLimit: RateLimitConfig;
  queue: QueueConfig;
}

const parseDatabaseUrl = (value: string): DatabaseConfig | null => {
  try {
    const parsed = new URL(value);
    const database =
      parsed.pathname.replace(/^\//, "") || process.env.DB_NAME || "devauth";
    const sslParam =
      parsed.searchParams.get("sslmode") || parsed.searchParams.get("ssl");
    const hostname = parsed.hostname || process.env.DB_HOST || "localhost";
    const explicitSslEnv = process.env.DB_SSL;
    const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(hostname);
    const schemaParam =
      parsed.searchParams.get("schema") ||
      parsed.searchParams.get("search_path");

    let ssl = explicitSslEnv ? explicitSslEnv === "true" : !isLocalHost;
    if (sslParam) {
      const normalized = sslParam.toLowerCase();
      if (["require", "true"].includes(normalized)) {
        ssl = true;
      }
      if (["disable", "false"].includes(normalized)) {
        ssl = false;
      }
    }

    const schemaFromUrl = schemaParam
      ? schemaParam.split(",")[0]?.trim()
      : undefined;
    const schema = schemaFromUrl || process.env.DB_SCHEMA || "devauth";

    return {
      host: hostname,
      port: parseInt(parsed.port || process.env.DB_PORT || "5432", 10),
      database,
      username: decodeURIComponent(
        parsed.username || process.env.DB_USER || "devauth_user",
      ),
      password: decodeURIComponent(
        parsed.password || process.env.DB_PASSWORD || "",
      ),
      ssl,
      schema,
      url: value,
    };
  } catch {
    return null;
  }
};

const parseRedisUrl = (value: string): RedisConfig | null => {
  try {
    const parsed = new URL(value);
    const pathname = parsed.pathname.replace(/^\//, "");

    return {
      host: parsed.hostname || process.env.REDIS_HOST || "localhost",
      port: parseInt(parsed.port || process.env.REDIS_PORT || "6379", 10),
      password: parsed.password
        ? decodeURIComponent(parsed.password)
        : process.env.REDIS_PASSWORD,
      db: pathname
        ? parseInt(pathname, 10)
        : parseInt(process.env.REDIS_DB || "0", 10),
      url: value,
    };
  } catch {
    return null;
  }
};

const databaseFromUrl = process.env.DATABASE_URL
  ? parseDatabaseUrl(process.env.DATABASE_URL)
  : null;
const redisFromUrl = process.env.REDIS_URL
  ? parseRedisUrl(process.env.REDIS_URL)
  : null;

export const getDefaultConfig = (): AppConfig => ({
  service: {
    name: process.env.SERVICE_NAME || "devauth-service",
    version: process.env.SERVICE_VERSION || "1.0.0",
    port: parseInt(process.env.PORT || "3000", 10),
    environment:
      (process.env.NODE_ENV as "development" | "staging" | "production") ||
      "development",
    logLevel: process.env.LOG_LEVEL || "info",
  },
  database: {
    host: databaseFromUrl?.host || process.env.DB_HOST || "localhost",
    port: databaseFromUrl?.port || parseInt(process.env.DB_PORT || "5432", 10),
    database: databaseFromUrl?.database || process.env.DB_NAME || "devauth",
    username:
      databaseFromUrl?.username || process.env.DB_USER || "devauth_user",
    password: databaseFromUrl?.password || process.env.DB_PASSWORD || "",
    ssl: databaseFromUrl?.ssl ?? (process.env.DB_SSL === "true" || false),
    schema: databaseFromUrl?.schema || process.env.DB_SCHEMA || "devauth",
    url: databaseFromUrl?.url,
  },
  redis: {
    host: redisFromUrl?.host || process.env.REDIS_HOST || "localhost",
    port: redisFromUrl?.port || parseInt(process.env.REDIS_PORT || "6379", 10),
    password: redisFromUrl?.password || process.env.REDIS_PASSWORD,
    db: redisFromUrl?.db ?? parseInt(process.env.REDIS_DB || "0", 10),
    url: redisFromUrl?.url,
  },
  jwt: {
    secret: process.env.JWT_SECRET || "devauth-jwt-secret",
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    refreshSecret:
      process.env.JWT_REFRESH_SECRET || "devauth-jwt-refresh-secret",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX || "100", 10), // limit each IP to 100 requests per windowMs
    message:
      process.env.RATE_LIMIT_MESSAGE ||
      "Too many requests from this IP, please try again later.",
    standardHeaders: process.env.RATE_LIMIT_STANDARD_HEADERS === "true",
    legacyHeaders: process.env.RATE_LIMIT_LEGACY_HEADERS === "true",
  },
  queue: {
    concurrency: parseInt(process.env.QUEUE_CONCURRENCY || "5", 10),
    removeOnComplete: process.env.QUEUE_REMOVE_ON_COMPLETE === "true",
    removeOnFail: process.env.QUEUE_REMOVE_ON_FAIL === "true",
    attempts: parseInt(process.env.QUEUE_ATTEMPTS || "3", 10),
    backoff: {
      type: process.env.QUEUE_BACKOFF_TYPE || "exponential",
      delay: parseInt(process.env.QUEUE_BACKOFF_DELAY || "1000", 10),
    },
  },
});

export const config = getDefaultConfig();
