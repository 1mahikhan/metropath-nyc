import { planTrip } from "@/lib/planTrip";

export function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!from) {
    return Response.json({ error: "Starting station not set" }, { status: 400 });
  }
  if (!to) {
    return Response.json({ error: "Destination station not set" }, { status: 400 });
  }

  const result = planTrip(from, to);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  return Response.json(result.trip);
}
