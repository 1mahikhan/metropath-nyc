import { describe, expect, it } from "vitest";
import { gtfsTimeToSeconds, typicalRideSeconds } from "./graph-stats";

describe("gtfsTimeToSeconds", () => {
  it("reads times past midnight as later than 24 hours", () => {
    expect(gtfsTimeToSeconds("25:10:30")).toBe(25 * 3600 + 10 * 60 + 30);
  });
});

describe("typicalRideSeconds", () => {
  it("returns the only sample when there is one", () => {
    expect(typicalRideSeconds([90])).toBe(90);
  });

  it("returns the shared value when every trip agrees", () => {
    expect(typicalRideSeconds([120, 120, 120, 120])).toBe(120);
  });

  it("stays between the fastest and slowest trip", () => {
    const result = typicalRideSeconds([60, 90, 90, 240]);
    expect(result).toBeGreaterThanOrEqual(60);
    expect(result).toBeLessThanOrEqual(240);
  });

  it("returns whole seconds", () => {
    expect(Number.isInteger(typicalRideSeconds([60, 61]))).toBe(true);
  });
});
