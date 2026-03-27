import { Request, Response, NextFunction } from "express";
import { RateLimiter, config } from "@devauth/shared-utils";

// Create rate limiter using shared utilities
const rateLimiter = RateLimiter.fromConfig(config.rateLimit);

/**
 * Rate limiting middleware
 * Apply this middleware to routes that need rate limiting
 */
export const rateLimitMiddleware = rateLimiter.getMiddleware();

/**
 * Custom rate limiting middleware for specific routes
 * @param windowMs - Window time in milliseconds
 * @param max - Maximum number of requests in the window
 */
export const createRateLimitMiddleware = (windowMs: number, max: number) => {
  const customRateLimiter = new RateLimiter({
    windowMs,
    max,
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: true,
  });

  return customRateLimiter.getMiddleware();
};

/**
 * Rate limiting middleware for authentication routes
 * More strict rate limiting for login/register endpoints
 */
export const authRateLimit = createRateLimitMiddleware(15 * 60 * 1000, 5); // 5 requests per 15 minutes

/**
 * Rate limiting middleware for general API routes
 * Standard rate limiting for most API endpoints
 */
export const apiRateLimit = createRateLimitMiddleware(15 * 60 * 1000, 100); // 100 requests per 15 minutes

/**
 * Rate limiting middleware for test routes
 * More permissive rate limiting for test endpoints
 */
export const testRateLimit = createRateLimitMiddleware(15 * 60 * 1000, 1000); // 1000 requests per 15 minutes

export default rateLimitMiddleware;
