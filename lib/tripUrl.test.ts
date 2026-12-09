import { describe, expect, it } from "vitest";
import { readTripParams, tripUrl } from "./tripUrl";

describe("tripUrl", () => {
  it("puts both station ids in the query string", () => {
    expect(tripUrl("127", "120")).toBe("/?from=127&to=120");
  });

  it("escapes characters that are not safe in a URL", () => {
    expect(tripUrl("A&B", "C D")).toBe("/?from=A%26B&to=C+D");
  });
});

describe("readTripParams", () => {
  it("reads back what tripUrl wrote", () => {
    const url = tripUrl("101", "R16");
    expect(readTripParams(url.slice(1))).toEqual({ fromId: "101", toId: "R16" });
  });

  it("returns null when a station is missing", () => {
    expect(readTripParams("?from=127")).toBeNull();
    expect(readTripParams("?from=127&to=")).toBeNull();
    expect(readTripParams("")).toBeNull();
  });
});
