"use client";

import { useEffect, useEffectEvent, useState } from "react";
import AccountPanel from "@/components/AccountPanel";
import RouteCard from "@/components/RouteCard";
import SavedTrips, { type SavedCommute } from "@/components/SavedTrips";
import SaveTripButton from "@/components/SaveTripButton";
import StationPicker, { type StationOption } from "@/components/StationPicker";
import { authClient } from "@/lib/auth-client";
import type { Trip } from "@/lib/planTrip";
import { readTripParams, tripUrl } from "@/lib/tripUrl";

type TripResult = { trip: Trip } | { error: string };

async function fetchTrip(fromId: string, toId: string): Promise<TripResult> {
  try {
    const params = new URLSearchParams({ from: fromId, to: toId });
    const response = await fetch("/api/routes?" + params.toString());
    const data = await response.json();
    return response.ok ? { trip: data } : { error: data.error };
  } catch {
    return { error: "Couldn't reach the server. Check your connection and try again." };
  }
}

export default function Home() {
  const { data: session } = authClient.useSession();
  const [from, setFrom] = useState<StationOption | null>(null);
  const [to, setTo] = useState<StationOption | null>(null);
  const [error, setError] = useState("");
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);
  const [savedVersion, setSavedVersion] = useState(0);

  function showTripResult(result: TripResult) {
    setIsLoading(false);

    if ("error" in result) {
      setError(result.error);
      setTrip(null);
      return;
    }
    setError("");
    setTrip(result.trip);
    setFrom({ ...result.trip.from, routes: [] });
    setTo({ ...result.trip.to, routes: [] });
    setPickerKey((key) => key + 1);
    window.history.replaceState(null, "", tripUrl(result.trip.from.id, result.trip.to.id));
  }

  async function openTrip(fromId: string, toId: string) {
    setIsLoading(true);
    showTripResult(await fetchTrip(fromId, toId));
  }

  function handleFindRoute() {
    if (!from || !to) {
      setError("Pick a station from the list for both From and To.");
      setTrip(null);
      return;
    }
    openTrip(from.id, to.id);
  }

  const showTripFromUrl = useEffectEvent(() => {
    const params = readTripParams(window.location.search);
    if (params) fetchTrip(params.fromId, params.toId).then(showTripResult);
  });

  useEffect(() => {
    showTripFromUrl();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 flex justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl bg-white rounded-xl p-5 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">MetroPath NYC</h1>
        <p className="text-gray-600 mt-2 mb-6 sm:mb-8">The fastest subway route between any two stations.</p>

        <AccountPanel />

        <StationPicker
          key={"from" + pickerKey}
          label="From"
          placeholder="Start typing a station"
          value={from}
          onChange={setFrom}
        />
        <StationPicker
          key={"to" + pickerKey}
          label="To"
          placeholder="Start typing a station"
          value={to}
          onChange={setTo}
        />

        <button
          onClick={handleFindRoute}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer font-medium py-3 rounded-lg"
        >
          {isLoading ? "Finding route…" : "Find Route"}
        </button>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {isLoading && (
          <div aria-busy="true" className="mt-6 sm:mt-8 border border-gray-200 rounded-xl p-4 sm:p-6 animate-pulse">
            <p className="text-sm text-gray-500">Finding the fastest route…</p>
            <div className="h-7 w-32 bg-gray-200 rounded mt-3 mb-5" />
            <div className="h-4 w-full bg-gray-200 rounded mb-3" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
          </div>
        )}
        {!isLoading && session && trip && (
          <SaveTripButton
            key={trip.from.id + "|" + trip.to.id}
            trip={trip}
            onSaved={() => setSavedVersion((version) => version + 1)}
          />
        )}
        {!isLoading && trip && <RouteCard trip={trip} />}
        {session && (
          <SavedTrips
            reloadKey={savedVersion}
            onOpen={(commute: SavedCommute) => openTrip(commute.fromId, commute.toId)}
          />
        )}
      </div>
    </main>
  );
}
