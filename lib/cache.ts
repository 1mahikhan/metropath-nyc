import { redis } from "@/lib/redis";

const memory = new Map<string, { value: unknown; expiresAt: number }>();

export async function getCached<T>(key: string): Promise<T | null> {
  if (redis) {
    return await redis.get<T>(key);
  }

  const entry = memory.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    memory.delete(key);
    return null;
  }
  return entry.value as T;
}

export async function setCached(key: string, value: unknown, seconds: number) {
  if (redis) {
    await redis.set(key, value, { ex: seconds });
    return;
  }

  memory.set(key, { value, expiresAt: Date.now() + seconds * 1000 });
}
