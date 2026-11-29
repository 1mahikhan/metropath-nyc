import GtfsRealtimeBindings from "gtfs-realtime-bindings";

const { FeedMessage } = GtfsRealtimeBindings.transit_realtime;

export interface FeedArrival {
  route: string;
  stopId: string;
  time: number;
}

export function parseFeed(buffer: Uint8Array): FeedArrival[] {
  const message = FeedMessage.decode(buffer);
  const arrivals: FeedArrival[] = [];

  for (const entity of message.entity) {
    const tripUpdate = entity.tripUpdate;
    if (!tripUpdate) continue;

    const route = tripUpdate.trip.routeId ?? "";
    for (const update of tripUpdate.stopTimeUpdate ?? []) {
      const time = update.arrival?.time ?? update.departure?.time;
      if (!update.stopId || time == null) continue;

      arrivals.push({ route, stopId: update.stopId, time: Number(time) });
    }
  }

  return arrivals;
}

export function nextArrivals(arrivals: FeedArrival[], route: string, stopId: string, now: number, limit = 3): number[] {
  const minutes: number[] = [];

  for (const arrival of arrivals) {
    if (arrival.route === route && arrival.stopId === stopId && arrival.time >= now) {
      minutes.push(Math.floor((arrival.time - now) / 60));
    }
  }

  minutes.sort((a, b) => a - b);
  return minutes.slice(0, limit);
}
