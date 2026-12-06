export function tripUrl(fromId: string, toId: string): string {
  return "/?" + new URLSearchParams({ from: fromId, to: toId }).toString();
}

export function readTripParams(search: string): { fromId: string; toId: string } | null {
  const params = new URLSearchParams(search);
  const fromId = params.get("from")?.trim();
  const toId = params.get("to")?.trim();
  if (!fromId || !toId) return null;
  return { fromId, toId };
}
