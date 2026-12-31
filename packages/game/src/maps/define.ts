import type { RouteColor } from "../types";

export type LabelSide = "n" | "e" | "s" | "w" | "ne" | "se" | "sw" | "nw";

export interface City {
  id: string;
  name: string;
  x: number;
  y: number;
  label: LabelSide;
}

export interface Route {
  id: string;
  a: string;
  b: string;
  length: number;
  color: RouteColor;
  /** The parallel route, when this one is half of a double route. */
  twin: string | null;
  /** 0 for a single route, -1 and 1 for the two halves of a double route. */
  lane: -1 | 0 | 1;
  /** Costs an uncertain surcharge in games that use the tunnel rule. */
  tunnel: boolean;
}

export interface Ticket {
  id: string;
  a: string;
  b: string;
  points: number;
}

export interface GameMap {
  id: string;
  width: number;
  height: number;
  /** What small screens show first. */
  centre: { x: number; y: number };
  cities: City[];
  routes: Route[];
  tickets: Ticket[];
  city: Map<string, City>;
  route: Map<string, Route>;
  ticket: Map<string, Ticket>;
  /** cityId -> routes that touch it */
  routesAt: Map<string, Route[]>;
}

interface MapSource {
  id: string;
  width: number;
  height: number;
  centre: { x: number; y: number };
  cities: City[];
  routes: (
    | [a: string, b: string, length: number, color: RouteColor]
    | [a: string, b: string, length: number, color: RouteColor, second: RouteColor]
  )[];
  /** Pairs from `routes`; both halves of a double route become tunnels. */
  tunnels: [a: string, b: string][];
  tickets: [a: string, b: string, points: number][];
}

export function defineMap(source: MapSource): GameMap {
  const tunnels = new Set(source.tunnels.map(([a, b]) => `${a}-${b}`));
  const routes = source.routes.flatMap(([a, b, length, color, second]): Route[] => {
    const id = `${a}-${b}`;
    const tunnel = tunnels.delete(id);
    if (!second) return [{ id, a, b, length, color, twin: null, lane: 0, tunnel }];
    return [
      { id: `${id}-1`, a, b, length, color, twin: `${id}-2`, lane: -1, tunnel },
      { id: `${id}-2`, a, b, length, color: second, twin: `${id}-1`, lane: 1, tunnel },
    ];
  });
  if (tunnels.size > 0) throw new Error(`Tunnels without a route: ${[...tunnels].join(", ")}`);
  const tickets = source.tickets.map(([a, b, points]) => ({ id: `${a}-${b}`, a, b, points }));

  const routesAt = new Map<string, Route[]>(source.cities.map((c) => [c.id, []]));
  for (const route of routes) {
    for (const end of [route.a, route.b]) {
      const list = routesAt.get(end);
      if (!list) throw new Error(`Route ${route.id} uses unknown city ${end}`);
      list.push(route);
    }
  }

  return {
    id: source.id,
    width: source.width,
    height: source.height,
    centre: source.centre,
    cities: source.cities,
    routes,
    tickets,
    city: new Map(source.cities.map((c) => [c.id, c])),
    route: new Map(routes.map((r) => [r.id, r])),
    ticket: new Map(tickets.map((t) => [t.id, t])),
    routesAt,
  };
}
