import { MinHeap } from "./minHeap";
import { WALK, type Graph, type RouteResult, type RouterOptions, type Step } from "./types";

// dijkstra, but each node is (station, line you're on) so switching trains can cost a wait
interface State {
  station: string;
  route: string;
}

const ON_FOOT = "";

function keyOf(state: State): string {
  return state.station + "|" + state.route;
}

export function findRoute(graph: Graph, fromId: string, toId: string, options: RouterOptions = {}): RouteResult | null {
  const boardingSeconds = options.boardingSeconds ?? (() => 0);

  const start: State = { station: fromId, route: ON_FOOT };
  const bestTime = new Map<string, number>([[keyOf(start), 0]]);
  const previous = new Map<string, { state: State; step: Step }>();
  const queue = new MinHeap<State>();
  queue.push(start, 0);

  while (queue.size > 0) {
    const { value: current, priority: time } = queue.pop()!;
    const currentKey = keyOf(current);

    // the heap can hold old entries for a state we already found a faster way to
    const isOutdatedEntry = time > bestTime.get(currentKey)!;
    if (isOutdatedEntry) continue;

    if (current.station === toId) {
      return buildResult(previous, currentKey, fromId, time);
    }

    for (const edge of graph.get(current.station) ?? []) {
      const isWalk = edge.route === WALK;
      const isBoarding = !isWalk && edge.route !== current.route;
      const waitSeconds = isBoarding ? boardingSeconds(edge.route) : 0;

      const next: State = { station: edge.to, route: isWalk ? ON_FOOT : edge.route };
      const nextKey = keyOf(next);
      const nextTime = time + waitSeconds + edge.seconds;

      if (nextTime < (bestTime.get(nextKey) ?? Infinity)) {
        bestTime.set(nextKey, nextTime);
        previous.set(nextKey, { state: current, step: { from: current.station, edge, waitSeconds } });
        queue.push(next, nextTime);
      }
    }
  }

  return null;
}

function buildResult(
  previous: Map<string, { state: State; step: Step }>,
  endKey: string,
  fromId: string,
  totalSeconds: number,
): RouteResult {
  const steps: Step[] = [];
  let key = endKey;

  while (previous.has(key)) {
    const link = previous.get(key)!;
    steps.unshift(link.step);
    key = keyOf(link.state);
  }

  const stationIds = [fromId, ...steps.map((step) => step.edge.to)];
  return { totalSeconds, stationIds, steps };
}
