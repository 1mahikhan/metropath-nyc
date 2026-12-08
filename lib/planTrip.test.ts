import { describe, expect, it } from "vitest";
import { planTrip } from "./planTrip";

// These run against the real data/subway.json.
describe("planTrip", () => {
  it("plans a one-seat ride on the 1 train", () => {
    const result = planTrip("127", "120"); // Times Sq-42 St to 96 St
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const subwayLegs = result.trip.legs.filter((leg) => leg.mode === "subway");
    expect(subwayLegs).toHaveLength(1);
    expect(result.trip.totalMinutes).toBeGreaterThan(5);
    expect(result.trip.totalMinutes).toBeLessThan(40);
  });

  it("gives the station and direction to board each train", () => {
    const result = planTrip("127", "120"); // Times Sq-42 St to 96 St, uptown
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const firstLeg = result.trip.legs.find((leg) => leg.mode === "subway");
    expect(firstLeg?.boardAt).toBe("127");
    expect(firstLeg?.direction).toBe("N");
  });

  it("plans a trip that needs a transfer", () => {
    const result = planTrip("101", "R16"); // Van Cortlandt Park-242 St to Times Sq (N/Q/R/W)
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.trip.legs.length).toBeGreaterThan(1);
  });

  it("rejects an unknown station", () => {
    expect(planTrip("nope", "127")).toEqual({ ok: false, status: 404, error: 'Unknown starting station "nope"' });
  });

  it("rejects a trip that starts and ends at the same station", () => {
    expect(planTrip("127", "127")).toEqual({
      ok: false,
      status: 400,
      error: "Start and destination are the same station",
    });
  });
});
