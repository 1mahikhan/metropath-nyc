import { getCached, setCached } from "@/lib/cache";
import { feedUrlForRoute } from "./feeds";
import { nextArrivals, parseFeed, type FeedArrival } from "./parseFeed";

const SNAPSHOT_SECONDS = 30;

async function loadFeed(url: string): Promise<FeedArrival[]> {
  const cached = await getCached<FeedArrival[]>("feed:" + url);
  if (cached) return cached;

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`MTA feed returned ${response.status}`);
  }

  const buffer = new Uint8Array(await response.arrayBuffer());
  const arrivals = parseFeed(buffer);
  await setCached("feed:" + url, arrivals, SNAPSHOT_SECONDS);
  return arrivals;
}

export async function getArrivals(route: string, stopId: string): Promise<number[] | null> {
  const url = feedUrlForRoute(route);
  if (!url) return null;

  const arrivals = await loadFeed(url);
  const now = Math.floor(Date.now() / 1000);
  return nextArrivals(arrivals, route, stopId, now);
}
