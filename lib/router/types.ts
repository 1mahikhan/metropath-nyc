export interface SubwayData {
  stations: { id: string; name: string; lat: number; lon: number; routes: string[] }[];
  routes: Record<string, { name: string; color: string; textColor: string; headwaySeconds: number }>;
  edges: { route: string; from: string; to: string; direction: string; seconds: number }[];
  transfers: { from: string; to: string; seconds: number }[];
}

export const WALK = "walk";

export interface Edge {
  to: string;
  seconds: number;
  route: string;
}

export type Graph = Map<string, Edge[]>;

export interface Step {
  from: string;
  edge: Edge;
  waitSeconds: number;
}

export interface RouteResult {
  totalSeconds: number;
  stationIds: string[];
  steps: Step[];
}

export interface RouterOptions {
  boardingSeconds?: (route: string) => number;
}

export interface Leg {
  route: string;
  fromId: string;
  toId: string;
  stops: number;
  rideSeconds: number;
  waitSeconds: number;
}
