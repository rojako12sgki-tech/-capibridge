import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export async function rateLimit(identifier: string, limit = 60, windowSeconds = 60) {
  const key = `rate_limit:${identifier}`;
  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, windowSeconds);
  }

  return {
    success: current <= limit,
    remaining: Math.max(0, limit - current),
    total: limit,
  };
}
