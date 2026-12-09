import GtfsRealtimeBindings from "gtfs-realtime-bindings";
import { describe, expect, it } from "vitest";
import { nextArrivals, parseFeed } from "./parseFeed";

const { FeedMessage } = GtfsRealtimeBindings.transit_realtime;
const now = 1_800_000_000;

function trip(id: string, route: string, stops: { stopId: string; time: number }[]) {
  return {
    id,
    tripUpdate: {
      trip: { tripId: id, routeId: route },
      stopTimeUpdate: stops.map((stop) => ({ stopId: stop.stopId, arrival: { time: stop.time } })),
    },
  };
}

function buildFeed() {
  const message = FeedMessage.create({
    header: { gtfsRealtimeVersion: "1.0", timestamp: now },
    entity: [
      trip("t1", "1", [
        { stopId: "127S", time: now + 120 },
        { stopId: "126S", time: now + 240 },
      ]),
      trip("t2", "1", [{ stopId: "127S", time: now + 600 }]),
      trip("t3", "1", [{ stopId: "127S", time: now - 60 }]),
      trip("t4", "2", [{ stopId: "127S", time: now + 30 }]),
      trip("t5", "1", [{ stopId: "127N", time: now + 90 }]),
    ],
  });
  return FeedMessage.encode(message).finish();
}

describe("parseFeed", () => {
  it("reads every stop time from the feed", () => {
    const arrivals = parseFeed(buildFeed());
    expect(arrivals).toHaveLength(6);
    expect(arrivals[0]).toEqual({ route: "1", stopId: "127S", time: now + 120 });
  });
});

describe("nextArrivals", () => {
  it("keeps only the right line, stop and direction, soonest first", () => {
    const arrivals = parseFeed(buildFeed());
    expect(nextArrivals(arrivals, "1", "127S", now)).toEqual([2, 10]);
  });

  it("stops at the limit", () => {
    const arrivals = parseFeed(buildFeed());
    expect(nextArrivals(arrivals, "1", "127S", now, 1)).toEqual([2]);
  });

  it("returns nothing when no train is coming", () => {
    const arrivals = parseFeed(buildFeed());
    expect(nextArrivals(arrivals, "7", "725S", now)).toEqual([]);
  });
});
