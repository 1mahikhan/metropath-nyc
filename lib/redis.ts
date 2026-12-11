import "server-only";
import { Redis } from "@upstash/redis";

// Upstash's own names, or the KV_* names the Vercel Storage integration adds
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

/**
 * Shared Redis client for cached MTA feed snapshots. Null when no Upstash URL and token are set.
 */
export const redis = url && token ? new Redis({ url, token }) : null;
