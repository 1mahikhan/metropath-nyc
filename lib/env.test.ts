import { describe, expect, it } from "vitest";
import { requireEnv } from "./env";

describe("requireEnv", () => {
  it("returns the value when it is set", () => {
    expect(requireEnv("DATABASE_URL", { DATABASE_URL: "postgresql://example" })).toBe("postgresql://example");
  });

  it("trims spaces around the value", () => {
    expect(requireEnv("BETTER_AUTH_SECRET", { BETTER_AUTH_SECRET: "  abc  " })).toBe("abc");
  });

  it("names the variable when it is missing", () => {
    expect(() => requireEnv("DATABASE_URL", {})).toThrow("DATABASE_URL is not set");
  });

  it("treats a blank value as missing", () => {
    expect(() => requireEnv("DATABASE_URL", { DATABASE_URL: "   " })).toThrow("DATABASE_URL is not set");
  });
});
