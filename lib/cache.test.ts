import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/redis", () => ({ redis: null }));

const { getCached, setCached } = await import("./cache");

afterEach(() => {
  vi.useRealTimers();
});

describe("in-memory cache", () => {
  it("returns what was saved", async () => {
    await setCached("feed:test", [1, 2, 3], 30);
    expect(await getCached("feed:test")).toEqual([1, 2, 3]);
  });

  it("returns null for a missing key", async () => {
    expect(await getCached("feed:missing")).toBeNull();
  });

  it("forgets a value after it expires", async () => {
    vi.useFakeTimers();
    await setCached("feed:old", "snapshot", 30);
    vi.advanceTimersByTime(31_000);
    expect(await getCached("feed:old")).toBeNull();
  });
});
