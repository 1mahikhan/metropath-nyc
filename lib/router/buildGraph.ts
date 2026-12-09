import { WALK, type Graph, type SubwayData } from "./types";

export function buildGraph(data: Pick<SubwayData, "edges" | "transfers">): Graph {
  const graph: Graph = new Map();

  function addEdge(from: string, to: string, seconds: number, route: string) {
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from)!.push({ to, seconds, route });
  }

  for (const ride of data.edges) {
    addEdge(ride.from, ride.to, ride.seconds, ride.route);
  }

  for (const transfer of data.transfers) {
    const isSameStation = transfer.from === transfer.to;
    if (!isSameStation) {
      addEdge(transfer.from, transfer.to, transfer.seconds, WALK);
    }
  }

  return graph;
}
