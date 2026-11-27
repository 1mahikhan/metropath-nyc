import subwayJson from "@/data/subway.json";
import { buildGraph } from "@/lib/router/buildGraph";
import { findRoute } from "@/lib/router/findRoute";
import { groupIntoLegs } from "@/lib/router/legs";
import { WALK, type SubwayData } from "@/lib/router/types";

const subway = subwayJson as SubwayData;
const graph = buildGraph(subway);
const stationsById = new Map(subway.stations.map((station) => [station.id, station]));

// if you show up at a random time you wait about half the time between trains
function expectedWaitSeconds(route: string): number {
  return (subway.routes[route]?.headwaySeconds ?? 600) / 2;
}

export interface TripLeg {
  mode: "subway" | "walk";
  line: string | null;
  lineColor: string | null;
  lineTextColor: string | null;
  from: string;
  to: string;
  stops: number;
  rideMinutes: number;
  waitMinutes: number;
}

export interface Trip {
  from: { id: string; name: string };
  to: { id: string; name: string };
  totalMinutes: number;
  legs: TripLeg[];
}

export type PlanResult =
  | { ok: true; trip: Trip }
  | { ok: false; status: 404; error: string };

const toMinutes = (seconds: number) => Math.round(seconds / 60);

export function planTrip(fromId: string, toId: string): PlanResult {
  const fromStation = stationsById.get(fromId);
  const toStation = stationsById.get(toId);
  if (!fromStation) return { ok: false, status: 404, error: `Unknown starting station "${fromId}"` };
  if (!toStation) return { ok: false, status: 404, error: `Unknown destination station "${toId}"` };

  const route = findRoute(graph, fromId, toId, { boardingSeconds: expectedWaitSeconds });
  if (!route) return { ok: false, status: 404, error: "No subway route connects these stations" };

  const legs = groupIntoLegs(route.steps).map((leg): TripLeg => {
    const line = leg.route === WALK ? null : subway.routes[leg.route];
    return {
      mode: leg.route === WALK ? "walk" : "subway",
      line: leg.route === WALK ? null : leg.route,
      lineColor: line?.color ?? null,
      lineTextColor: line?.textColor ?? null,
      from: stationsById.get(leg.fromId)?.name ?? leg.fromId,
      to: stationsById.get(leg.toId)?.name ?? leg.toId,
      stops: leg.stops,
      rideMinutes: toMinutes(leg.rideSeconds),
      waitMinutes: toMinutes(leg.waitSeconds),
    };
  });

  return {
    ok: true,
    trip: {
      from: { id: fromStation.id, name: fromStation.name },
      to: { id: toStation.id, name: toStation.name },
      totalMinutes: toMinutes(route.totalSeconds),
      legs,
    },
  };
}
