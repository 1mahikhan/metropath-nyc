import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(request: Request, { params }: RouteContext<"/api/commutes/[id]">) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Log in to delete saved trips" }, { status: 401 });
  }

  const { id } = await params;
  // filtering on userId too means someone else's trip looks the same as a missing one
  const deleted = await getDb().savedCommute.deleteMany({ where: { id, userId: session.user.id } });
  if (deleted.count === 0) {
    return Response.json({ error: "Saved trip not found" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
