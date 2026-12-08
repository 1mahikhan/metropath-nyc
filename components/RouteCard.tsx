import LiveArrivals from "@/components/LiveArrivals";
import type { Trip } from "@/lib/planTrip";

export default function RouteCard({ trip }: { trip: Trip }) {
  return (
    <div className="mt-6 sm:mt-8 border border-gray-200 text-black rounded-xl p-4 sm:p-6">
      <h2 className="font-bold">Fastest route</h2>
      <p className="text-2xl font-bold mt-2 mb-5">{trip.totalMinutes} minutes</p>

      <ol className="space-y-4">
        {trip.legs.map((leg, index) => (
          <li key={index} className="flex gap-3 items-start">
            {leg.mode === "subway" ? (
              <span
                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                style={{ backgroundColor: leg.lineColor ?? "#808183", color: leg.lineTextColor ?? "#FFFFFF" }}
              >
                {leg.line}
              </span>
            ) : (
              <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 text-sm">
                Walk
              </span>
            )}

            <div className="min-w-0">
              {leg.mode === "subway" ? (
                <p>
                  Take the <b>{leg.line}</b> from {leg.from} to {leg.to}
                </p>
              ) : leg.from === leg.to ? (
                <p>Transfer inside {leg.from} station</p>
              ) : (
                <p>
                  Walk from {leg.from} to {leg.to}
                </p>
              )}
              <p className="text-sm text-gray-600">
                {leg.mode === "subway" && `${leg.stops} ${leg.stops === 1 ? "stop" : "stops"} · `}
                {leg.rideMinutes} min
                {leg.waitMinutes > 0 && ` · about ${leg.waitMinutes} min wait`}
              </p>
              {leg.mode === "subway" && leg.line && leg.direction && (
                <LiveArrivals route={leg.line} station={leg.boardAt} direction={leg.direction} />
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
