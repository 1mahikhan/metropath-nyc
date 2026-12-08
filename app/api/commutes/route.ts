import { getAuth } from "@/lib/auth";
import { parseCommuteInput } from "@/lib/commuteInput";
import { getDb } from "@/lib/db";
import { planTrip } from "@/lib/planTrip";

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Log in to see your saved trips" }, { status: 401 });
  }

  const commutes = await getDb().savedCommute.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ commutes });
}

export async function POST(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Log in to save trips" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the trip as JSON" }, { status: 400 });
  }

  const parsed = parseCommuteInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const { name, fromId, toId } = parsed.input;
  const result = planTrip(fromId, toId);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  const { from, to } = result.trip;
  const commute = await getDb().savedCommute.create({
    data: {
      userId: session.user.id,
      name: name || `${from.name} to ${to.name}`,
      fromId: from.id,
      fromName: from.name,
      toId: to.id,
      toName: to.name,
    },
  });
  return Response.json(commute, { status: 201 });
}
