import { describe, expect, it } from "vitest";
import { groupIntoLegs } from "./legs";
import type { Step } from "./types";

const step = (from: string, to: string, route: string, seconds: number, waitSeconds = 0): Step => ({
  from,
  edge: { to, route, seconds },
  waitSeconds,
});

describe("groupIntoLegs", () => {
  it("merges consecutive steps on the same line", () => {
    const legs = groupIntoLegs([step("A", "B", "1", 60, 150), step("B", "C", "1", 90)]);
    expect(legs).toEqual([{ route: "1", fromId: "A", toId: "C", stops: 2, rideSeconds: 150, waitSeconds: 150 }]);
  });

  it("starts a new leg when the line changes", () => {
    const legs = groupIntoLegs([step("A", "B", "1", 60, 150), step("B", "X", "walk", 180), step("X", "Y", "7", 60, 120)]);
    expect(legs.map((leg) => leg.route)).toEqual(["1", "walk", "7"]);
  });

  it("returns no legs for an empty route", () => {
    expect(groupIntoLegs([])).toEqual([]);
  });
});
