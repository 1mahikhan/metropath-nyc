import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Shared Redis client for cached MTA feed snapshots. Reads UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN from the environment. Null when they aren't set.
 */
export const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? Redis.fromEnv() : null;
