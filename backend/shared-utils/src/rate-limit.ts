import { RateLimitConfig } from "./types";
import { Logger } from "./logger";

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  message: string;
  standardHeaders: boolean;
  legacyHeaders: boolean;
  store?: any;
}

export class RateLimiter {
  private options: RateLimiterOptions;
  private logger: Logger;
  private store: Map<string, { count: number; resetTime: number }> = new Map();

  constructor(options: RateLimiterOptions, logger?: Logger) {
    this.options = options;
    this.logger = logger || Logger.getInstance();
  }

  public async checkRateLimit(
    identifier: string,
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const now = Date.now();
    const windowMs = this.options.windowMs;

    let record = this.store.get(identifier);

    // If no record exists or the window has expired, create a new one
    if (!record || record.resetTime <= now) {
      record = {
        count: 0,
        resetTime: now + windowMs,
      };
      this.store.set(identifier, record);
    }

    // Increment the count
    record.count += 1;

    const remaining = Math.max(0, this.options.max - record.count);
    const allowed = record.count <= this.options.max;

    // Clean up expired records periodically
    if (Math.random() < 0.1) {
      // 10% chance to clean up
      this.cleanupExpiredRecords(now);
    }

    return {
      allowed,
      remaining,
      resetTime: record.resetTime,
    };
  }

  private cleanupExpiredRecords(now: number): void {
    for (const [key, record] of this.store.entries()) {
      if (record.resetTime <= now) {
        this.store.delete(key);
      }
    }
  }

  public getMiddleware() {
    return async (req: any, res: any, next: any) => {
      try {
        // Use IP address as identifier
        const identifier =
          req.headers["x-forwarded-for"] || req.connection.remoteAddress;

        const { allowed, remaining, resetTime } =
          await this.checkRateLimit(identifier);

        // Set rate limit headers
        if (this.options.standardHeaders) {
          res.setHeader("RateLimit-Limit", this.options.max);
          res.setHeader("RateLimit-Remaining", remaining);
          res.setHeader(
            "RateLimit-Reset",
            Math.ceil((resetTime - Date.now()) / 1000),
          );
        }

        if (this.options.legacyHeaders) {
          res.setHeader("X-RateLimit-Limit", this.options.max);
          res.setHeader("X-RateLimit-Remaining", remaining);
          res.setHeader(
            "X-RateLimit-Reset",
            Math.ceil((resetTime - Date.now()) / 1000),
          );
        }

        if (!allowed) {
          res.status(429).json({
            success: false,
            message: this.options.message,
            error: "Rate limit exceeded",
          });
          return;
        }

        next();
      } catch (error) {
        this.logger.error("Rate limiting error", { error });
        next();
      }
    };
  }

  public static fromConfig(
    config: RateLimitConfig,
    logger?: Logger,
  ): RateLimiter {
    return new RateLimiter(config, logger);
  }
}

export default RateLimiter;
