import { searchStations } from "@/lib/stations";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";

  const matches = searchStations(query);
  return Response.json({ stations: matches }); 
}