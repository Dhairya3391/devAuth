import { createClient, RedisClientType } from "redis";
import { redisUrl } from "../config/redis";

// Create Redis client
const client: RedisClientType = createClient({
  url: redisUrl,
});

// Handle Redis connection errors
client.on("error", (err) => {
  console.error("Redis Client Error:", err);
});

// Connect to Redis
export const connectRedis = async (): Promise<void> => {
  try {
    await client.connect();
    console.log("Redis connected successfully");
  } catch (error) {
    console.error("Redis connection failed:", error);
    throw error;
  }
};

// Test Redis connection
export const testRedisConnection = async (): Promise<boolean> => {
  try {
    await client.ping();
    console.log("Redis connection test successful");
    return true;
  } catch (error) {
    console.error("Redis connection test failed:", error);
    return false;
  }
};

// Export the client for use in other services
export default client;
