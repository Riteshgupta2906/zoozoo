import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

// Create a single Redis instance to be shared
// In Next.js dev mode, global variable is used to prevent multiple connections on hot reload
const globalForRedis = global;

export const redis = globalForRedis.redis || new Redis(REDIS_URL);

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}
