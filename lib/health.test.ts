import { describe, expect, it } from "vitest";
import { isHealthy, runCheck } from "./health";

describe("runCheck", () => {
  it("returns ok when the check succeeds", async () => {
    expect(await runCheck(async () => "PONG")).toBe("ok");
  });

  it("returns error when the check throws", async () => {
    expect(await runCheck(async () => Promise.reject(new Error("connection refused")))).toBe("error");
  });

  it("returns error when the check takes too long", async () => {
    const neverFinishes = () => new Promise(() => {});
    expect(await runCheck(neverFinishes, 10)).toBe("error");
  });
});

describe("isHealthy", () => {
  it("is healthy when everything is ok", () => {
    expect(isHealthy({ database: "ok", redis: "ok", feeds: "ok" })).toBe(true);
  });

  it("is still healthy without Redis", () => {
    expect(isHealthy({ database: "ok", redis: "not configured", feeds: "ok" })).toBe(true);
  });

  it("is unhealthy when the database is missing or down", () => {
    expect(isHealthy({ database: "not configured", redis: "ok", feeds: "ok" })).toBe(false);
    expect(isHealthy({ database: "error", redis: "ok", feeds: "ok" })).toBe(false);
  });

  it("is unhealthy when Redis is set up but failing", () => {
    expect(isHealthy({ database: "ok", redis: "error", feeds: "ok" })).toBe(false);
  });

  it("is unhealthy when the MTA feeds can't be reached", () => {
    expect(isHealthy({ database: "ok", redis: "ok", feeds: "error" })).toBe(false);
  });
});
