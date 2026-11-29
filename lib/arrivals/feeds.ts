const FEED_BASE = "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2F";

const feedRoutes: Record<string, string[]> = {
  "gtfs": ["1", "2", "3", "4", "5", "6", "6X", "7", "7X", "GS"],
  "gtfs-ace": ["A", "C", "E", "H"],
  "gtfs-bdfm": ["B", "D", "F", "FX", "M", "FS"],
  "gtfs-g": ["G"],
  "gtfs-jz": ["J", "Z"],
  "gtfs-nqrw": ["N", "Q", "R", "W"],
  "gtfs-l": ["L"],
  "gtfs-si": ["SI"],
};

export function feedUrlForRoute(route: string): string | null {
  for (const feed in feedRoutes) {
    if (feedRoutes[feed].includes(route)) {
      return FEED_BASE + feed;
    }
  }
  return null;
}
