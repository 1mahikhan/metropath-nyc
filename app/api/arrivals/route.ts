import subway from "@/data/subway.json";
import { getArrivals } from "@/lib/arrivals/getArrivals";

const stationIds = new Set(subway.stations.map((station) => station.id));

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const route = searchParams.get("route") ?? "";
  const station = searchParams.get("station") ?? "";
  const direction = searchParams.get("direction") ?? "";

  if (!(route in subway.routes)) {
    return Response.json({ error: "Unknown line" }, { status: 400 });
  }
  if (!stationIds.has(station)) {
    return Response.json({ error: "Unknown station" }, { status: 400 });
  }
  if (direction !== "N" && direction !== "S") {
    return Response.json({ error: "Direction must be N or S" }, { status: 400 });
  }

  try {
    const minutes = await getArrivals(route, station + direction);
    if (minutes === null) {
      return Response.json({ error: "No live feed for this line" }, { status: 404 });
    }
    return Response.json({ route, station, direction, minutes });
  } catch {
    return Response.json({ error: "Couldn't load live arrivals from the MTA" }, { status: 502 });
  }
}
