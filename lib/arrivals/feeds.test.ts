import { describe, expect, it } from "vitest";
import { feedUrlForRoute } from "./feeds";

describe("feedUrlForRoute", () => {
  it("finds the feed for a line", () => {
    expect(feedUrlForRoute("1")).toBe("https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs");
    expect(feedUrlForRoute("Q")).toBe("https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-nqrw");
    expect(feedUrlForRoute("SI")).toBe("https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-si");
  });

  it("returns null for a line it doesn't know", () => {
    expect(feedUrlForRoute("X9")).toBeNull();
  });
});
