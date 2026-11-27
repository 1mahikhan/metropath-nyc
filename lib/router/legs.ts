import type { Leg, Step } from "./types";

export function groupIntoLegs(steps: Step[]): Leg[] {
  const legs: Leg[] = [];

  for (const step of steps) {
    const current = legs.at(-1);
    const continuesLeg = current !== undefined && current.route === step.edge.route && step.waitSeconds === 0;

    if (continuesLeg) {
      current.toId = step.edge.to;
      current.stops += 1;
      current.rideSeconds += step.edge.seconds;
    } else {
      legs.push({
        route: step.edge.route,
        fromId: step.from,
        toId: step.edge.to,
        stops: 1,
        rideSeconds: step.edge.seconds,
        waitSeconds: step.waitSeconds,
      });
    }
  }

  return legs;
}
