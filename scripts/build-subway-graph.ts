import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "csv-parse/sync";
import { gtfsTimeToSeconds, typicalRideSeconds } from "../lib/graph-stats.ts";

/**
 * Builds data/subway.json, the graph the route planner searches, from the MTA's static
 * subway schedule in data/raw/gtfs. Uses the weekday timetable only.
 */

type Row = Record<string, string>;

const GTFS_DIR = join(import.meta.dirname, "..", "data", "raw", "gtfs");
const OUTPUT_FILE = join(import.meta.dirname, "..", "data", "subway.json");
const SERVICE_ID = "Weekday";
const DAYTIME_START = 7 * 3600;
const DAYTIME_END = 19 * 3600;
const DEFAULT_HEADWAY_SECONDS = 600;

function readCsv(name: string): Row[] {
  return parse(readFileSync(join(GTFS_DIR, `${name}.txt`)), { columns: true, skip_empty_lines: true });
}

const parentOf = new Map<string, string>();
const stations = new Map<string, { id: string; name: string; lat: number; lon: number; routes: Set<string> }>();
for (const stop of readCsv("stops")) {
  if (stop.location_type === "1") {
    stations.set(stop.stop_id, {
      id: stop.stop_id,
      name: stop.stop_name,
      lat: Number(stop.stop_lat),
      lon: Number(stop.stop_lon),
      routes: new Set(),
    });
  } else {
    parentOf.set(stop.stop_id, stop.parent_station);
  }
}

const routes: Record<string, { name: string; color: string; textColor: string; headwaySeconds: number }> = {};
for (const route of readCsv("routes")) {
  routes[route.route_id] = {
    name: route.route_long_name,
    color: `#${route.route_color || "808183"}`,
    textColor: `#${route.route_text_color || "FFFFFF"}`,
    headwaySeconds: DEFAULT_HEADWAY_SECONDS,
  };
}

const routeOfTrip = new Map<string, string>();
for (const trip of readCsv("trips")) {
  if (trip.service_id === SERVICE_ID) routeOfTrip.set(trip.trip_id, trip.route_id);
}

const rideSamples = new Map<string, number[]>();
const daytimeTripsPerRoute = new Map<string, number>();
let previous: Row | undefined;

for (const stopTime of readCsv("stop_times")) {
  const route = routeOfTrip.get(stopTime.trip_id);
  if (!route) continue;

  const isSameTrip = previous?.trip_id === stopTime.trip_id;
  if (!isSameTrip) {
    const departure = gtfsTimeToSeconds(stopTime.departure_time);
    if (departure >= DAYTIME_START && departure < DAYTIME_END) {
      daytimeTripsPerRoute.set(route, (daytimeTripsPerRoute.get(route) ?? 0) + 1);
    }
  }

  if (previous && isSameTrip) {
    const seconds = gtfsTimeToSeconds(stopTime.arrival_time) - gtfsTimeToSeconds(previous.departure_time);
    const key = `${route}|${previous.stop_id}|${stopTime.stop_id}`;
    if (!rideSamples.has(key)) rideSamples.set(key, []);
    rideSamples.get(key)!.push(seconds);
  }
  previous = stopTime;
}

const edges = [...rideSamples].map(([key, samples]) => {
  const [route, fromPlatform, toPlatform] = key.split("|");
  const from = parentOf.get(fromPlatform)!;
  const to = parentOf.get(toPlatform)!;
  stations.get(from)!.routes.add(route);
  stations.get(to)!.routes.add(route);
  return { route, from, to, direction: fromPlatform.slice(-1), seconds: typicalRideSeconds(samples) };
});

const daytimeSeconds = DAYTIME_END - DAYTIME_START;
for (const [route, tripCount] of daytimeTripsPerRoute) {
  const tripsPerDirection = tripCount / 2;
  routes[route].headwaySeconds = Math.round(daytimeSeconds / tripsPerDirection);
}

const transfers = readCsv("transfers").map((transfer) => ({
  from: transfer.from_stop_id,
  to: transfer.to_stop_id,
  seconds: Number(transfer.min_transfer_time || 0),
}));

const graph = {
  builtFrom: `MTA GTFS static subway feed, ${SERVICE_ID} service`,
  stations: [...stations.values()]
    .filter((station) => station.routes.size > 0)
    .map((station) => ({ ...station, routes: [...station.routes].sort() })),
  routes,
  edges,
  transfers,
};

writeFileSync(OUTPUT_FILE, JSON.stringify(graph));
console.log(
  `Wrote ${graph.stations.length} stations, ${edges.length} ride edges, ${transfers.length} transfers to ${OUTPUT_FILE}`,
);
