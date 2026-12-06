"use client";

import { useState } from "react";
import AccountPanel from "@/components/AccountPanel";
import RouteCard from "@/components/RouteCard";
import SaveTripButton from "@/components/SaveTripButton";
import StationPicker, { type StationOption } from "@/components/StationPicker";
import { authClient } from "@/lib/auth-client";
import type { Trip } from "@/lib/planTrip";

export default function Home() {
  const { data: session } = authClient.useSession();
  const [from, setFrom] = useState<StationOption | null>(null);
  const [to, setTo] = useState<StationOption | null>(null);
  const [error, setError] = useState("");
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleFindRoute() {
    if (!from || !to) {
      setError("Pick a station from the list for both From and To.");
      setTrip(null);
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ from: from.id, to: to.id });
      const response = await fetch("/api/routes?" + params.toString());
      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        setTrip(null);
        return;
      }
      setTrip(data);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-xl p-8">
        <h1 className="text-3xl font-bold text-gray-900">MetroPath NYC</h1>
        <p className="text-gray-600 mt-2 mb-8">The fastest subway route between any two stations.</p>

        <AccountPanel />

        <StationPicker label="From" placeholder="Start typing a station" value={from} onChange={setFrom} />
        <StationPicker label="To" placeholder="Start typing a station" value={to} onChange={setTo} />

        <button
          onClick={handleFindRoute}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer font-medium py-3 rounded-lg"
        >
          {isLoading ? "Finding route…" : "Find Route"}
        </button>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {session && trip && <SaveTripButton key={trip.from.id + "|" + trip.to.id} trip={trip} />}
        {trip && <RouteCard trip={trip} />}
      </div>
    </main>
  );
}
