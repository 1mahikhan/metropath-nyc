"use client";

import { useEffect, useState } from "react";
import { tripUrl } from "@/lib/tripUrl";

export type SavedCommute = {
  id: string;
  name: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
};

type SavedTripsProps = {
  reloadKey: number;
  onOpen: (commute: SavedCommute) => void;
};

export default function SavedTrips({ reloadKey, onOpen }: SavedTripsProps) {
  const [commutes, setCommutes] = useState<SavedCommute[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCommutes() {
      try {
        const response = await fetch("/api/commutes", { signal: controller.signal });
        if (!response.ok) {
          setFailed(true);
          return;
        }
        const data = await response.json();
        setCommutes(data.commutes);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    loadCommutes();
    return () => controller.abort();
  }, [reloadKey]);

  async function handleDelete(id: string) {
    const response = await fetch("/api/commutes/" + encodeURIComponent(id), { method: "DELETE" });
    if (response.ok || response.status === 404) {
      setCommutes((current) => current?.filter((commute) => commute.id !== id) ?? null);
    }
  }

  if (failed) return <p className="mt-8 text-sm text-gray-400">Couldn&apos;t load your saved trips</p>;
  if (commutes === null) return null;

  return (
    <div className="mt-8">
      <h2 className="font-bold text-gray-900 mb-3">Saved trips</h2>
      {commutes.length === 0 ? (
        <p className="text-sm text-gray-600">No saved trips yet. Plan a route and press Save this trip.</p>
      ) : (
        <ul className="space-y-2">
          {commutes.map((commute) => (
            <li key={commute.id} className="flex items-center justify-between gap-3 border border-gray-200 rounded-lg px-4 py-2">
              <a
                href={tripUrl(commute.fromId, commute.toId)}
                onClick={(event) => {
                  event.preventDefault();
                  onOpen(commute);
                }}
                className="min-w-0 break-words text-left text-black hover:text-blue-600"
              >
                <span className="block font-medium">{commute.name}</span>
                <span className="block text-sm text-gray-500">
                  {commute.fromName} to {commute.toName}
                </span>
              </a>
              <button
                onClick={() => handleDelete(commute.id)}
                className="shrink-0 text-sm text-gray-500 hover:text-red-600 cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
