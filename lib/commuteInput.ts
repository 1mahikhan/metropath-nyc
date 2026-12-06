export const MAX_NAME_LENGTH = 60;

export interface CommuteInput {
  name: string;
  fromId: string;
  toId: string;
}

export type CommuteInputResult = { ok: true; input: CommuteInput } | { ok: false; error: string };

// checks the JSON body sent to POST /api/commutes; the station ids are checked later by planTrip
export function parseCommuteInput(body: unknown): CommuteInputResult {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Send the trip as JSON" };

  const { name, fromId, toId } = body as Record<string, unknown>;
  if (typeof fromId !== "string" || fromId.trim() === "") return { ok: false, error: "Starting station not set" };
  if (typeof toId !== "string" || toId.trim() === "") return { ok: false, error: "Destination station not set" };
  if (fromId.trim() === toId.trim()) return { ok: false, error: "Start and destination are the same station" };
  if (name !== undefined && typeof name !== "string") return { ok: false, error: "Name must be text" };

  const trimmedName = (name ?? "").trim();
  if (trimmedName.length > MAX_NAME_LENGTH) {
    return { ok: false, error: `Name must be ${MAX_NAME_LENGTH} characters or less` };
  }

  return { ok: true, input: { name: trimmedName, fromId: fromId.trim(), toId: toId.trim() } };
}
