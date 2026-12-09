import { describe, expect, it } from "vitest";
import { buildGraph } from "./buildGraph";
import { findRoute } from "./findRoute";
import type { SubwayData } from "./types";

// A tiny made-up subway:
//
//   A --1 (60s)--> B --1 (60s)--> C        slow local: 120s total
//   A --2 (30s)--> D --2 (30s)--> C        fast express: 60s total
//   E has no connections at all
//
const tinySubway: Pick<SubwayData, "edges" | "transfers"> = {
  edges: [
    { route: "1", from: "A", to: "B", direction: "S", seconds: 60 },
    { route: "1", from: "B", to: "C", direction: "S", seconds: 60 },
    { route: "2", from: "A", to: "D", direction: "S", seconds: 30 },
    { route: "2", from: "D", to: "C", direction: "S", seconds: 30 },
  ],
  transfers: [],
};

const graph = buildGraph(tinySubway);

describe("findRoute", () => {
  it("picks the faster of two paths", () => {
    const route = findRoute(graph, "A", "C");
    expect(route?.stationIds).toEqual(["A", "D", "C"]);
  });

  it("adds up the total time", () => {
    expect(findRoute(graph, "A", "C")?.totalSeconds).toBe(60);
  });

  it("returns a zero-time route when start and end are the same", () => {
    expect(findRoute(graph, "A", "A")).toEqual({ totalSeconds: 0, stationIds: ["A"], steps: [] });
  });

  it("returns null when the destination can't be reached", () => {
    expect(findRoute(graph, "A", "E")).toBeNull();
  });
});

describe("findRoute with boarding waits", () => {
  // Two lines share the track from A to C. Switching lines costs a wait, so the best route
  // stays on one train instead of hopping between them at B.
  const sharedTrack = buildGraph({
    edges: [
      { route: "2", from: "A", to: "B", direction: "S", seconds: 60 },
      { route: "3", from: "A", to: "B", direction: "S", seconds: 60 },
      { route: "2", from: "B", to: "C", direction: "S", seconds: 60 },
      { route: "3", from: "B", to: "C", direction: "S", seconds: 59 },
    ],
    transfers: [],
  });
  const wait = () => 120;

  it("counts the first boarding wait", () => {
    expect(findRoute(sharedTrack, "A", "C", { boardingSeconds: wait })?.totalSeconds).toBe(120 + 119);
  });

  it("stays on one line instead of switching for a one-second gain", () => {
    const route = findRoute(sharedTrack, "A", "C", { boardingSeconds: wait })!;
    const lines = new Set(route.steps.map((step) => step.edge.route));
    expect(lines.size).toBe(1);
  });

  it("walking a transfer costs no wait, but boarding after it does", () => {
    const withWalk = buildGraph({
      edges: [
        { route: "1", from: "A", to: "B", direction: "S", seconds: 60 },
        { route: "7", from: "X", to: "Y", direction: "S", seconds: 60 },
      ],
      transfers: [{ from: "B", to: "X", seconds: 180 }],
    });
    const route = findRoute(withWalk, "A", "Y", { boardingSeconds: wait })!;
    expect(route.totalSeconds).toBe(120 + 60 + 180 + 120 + 60);
  });
});
