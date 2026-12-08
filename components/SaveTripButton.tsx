"use client";

import { useState } from "react";
import { MAX_NAME_LENGTH } from "@/lib/commuteInput";
import type { Trip } from "@/lib/planTrip";

type SaveTripButtonProps = {
  trip: Trip;
  onSaved?: () => void;
};

export default function SaveTripButton({ trip, onSaved }: SaveTripButtonProps) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    setStatus("saving");
    try {
      const response = await fetch("/api/commutes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, fromId: trip.from.id, toId: trip.to.id }),
      });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error);
        setStatus("idle");
        return;
      }
      setStatus("saved");
      onSaved?.();
    } catch {
      setError("Couldn't save the trip. Try again.");
      setStatus("idle");
    }
  }

  if (status === "saved") {
    return <p className="mt-4 text-sm text-green-700">Saved to your trips.</p>;
  }

  return (
    <div className="mt-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder={`${trip.from.name} to ${trip.to.name}`}
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="flex-1 min-w-0 border border-gray-400 text-black rounded-lg px-3 py-2 text-sm"
        />
        <button
          onClick={handleSave}
          disabled={status === "saving"}
          className="bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-60 cursor-pointer text-sm font-medium px-4 py-2 rounded-lg"
        >
          {status === "saving" ? "Saving…" : "Save this trip"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
