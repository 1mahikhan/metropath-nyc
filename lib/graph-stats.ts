/**
 * The typical ride time between two neighboring stops, used as that edge's weight in the
 * route planner. Resistant to the occasional unusually slow scheduled trip.
 *
 * @param samples Ride times in seconds, one per scheduled trip that runs between the two stops.
 *                Always has at least one entry.
 * @returns A whole number of seconds.
 */
export function typicalRideSeconds(samples: number[]): number {
  const sorted = [...samples].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return Math.round(median);
}

/** Turns a GTFS time like "25:10:30" into seconds after the service day started. */
export function gtfsTimeToSeconds(time: string): number {
  const [hours, minutes, seconds] = time.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}
