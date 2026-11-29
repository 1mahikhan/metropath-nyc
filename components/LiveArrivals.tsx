"use client";

import { useEffect, useState } from "react";

type LiveArrivalsProps = {
  route: string;
  station: string;
  direction: string;
};

export default function LiveArrivals({ route, station, direction }: LiveArrivalsProps) {
  const [minutes, setMinutes] = useState<number[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams({ route, station, direction });
    const controller = new AbortController();

    async function loadArrivals() {
      try {
        const response = await fetch("/api/arrivals?" + params.toString(), { signal: controller.signal });
        if (!response.ok) {
          setFailed(true);
          return;
        }
        const data = await response.json();
        setMinutes(data.minutes);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    loadArrivals();
    return () => controller.abort();
  }, [route, station, direction]);

  if (failed) return <p className="text-sm text-gray-400">Live times unavailable</p>;
  if (minutes === null) return <p className="text-sm text-gray-400">Checking live times…</p>;
  if (minutes.length === 0) return <p className="text-sm text-gray-600">No trains reported right now</p>;

  const times = minutes.map((minute) => (minute === 0 ? "now" : `${minute} min`));
  return <p className="text-sm text-green-700">Next trains: {times.join(", ")}</p>;
}
