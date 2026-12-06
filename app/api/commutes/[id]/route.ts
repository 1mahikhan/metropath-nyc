import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(request: Request, { params }: RouteContext<"/api/commutes/[id]">) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json({ error: "Log in to delete saved trips" }, { status: 401 });
  }

  const { id } = await params;
  // filtering on userId too means someone else's trip looks the same as a missing one
  const deleted = await db.savedCommute.deleteMany({ where: { id, userId: session.user.id } });
  if (deleted.count === 0) {
    return Response.json({ error: "Saved trip not found" }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
