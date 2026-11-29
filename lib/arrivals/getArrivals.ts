import { feedUrlForRoute } from "./feeds";
import { nextArrivals, parseFeed, type FeedArrival } from "./parseFeed";

async function loadFeed(url: string): Promise<FeedArrival[]> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`MTA feed returned ${response.status}`);
  }

  const buffer = new Uint8Array(await response.arrayBuffer());
  return parseFeed(buffer);
}

export async function getArrivals(route: string, stopId: string): Promise<number[] | null> {
  const url = feedUrlForRoute(route);
  if (!url) return null;

  const arrivals = await loadFeed(url);
  const now = Math.floor(Date.now() / 1000);
  return nextArrivals(arrivals, route, stopId, now);
}
