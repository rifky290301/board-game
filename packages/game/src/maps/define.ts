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
  cities: City[];
  routes: (
    | [a: string, b: string, length: number, color: RouteColor]
    | [a: string, b: string, length: number, color: RouteColor, second: RouteColor]
  )[];
  tickets: [a: string, b: string, points: number][];
}

export function defineMap(source: MapSource): GameMap {
  const routes = source.routes.flatMap(([a, b, length, color, second]): Route[] => {
    const id = `${a}-${b}`;
    if (!second) return [{ id, a, b, length, color, twin: null, lane: 0 }];
    return [
      { id: `${id}-1`, a, b, length, color, twin: `${id}-2`, lane: -1 },
      { id: `${id}-2`, a, b, length, color: second, twin: `${id}-1`, lane: 1 },
    ];
  });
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
    cities: source.cities,
    routes,
    tickets,
    city: new Map(source.cities.map((c) => [c.id, c])),
    route: new Map(routes.map((r) => [r.id, r])),
    ticket: new Map(tickets.map((t) => [t.id, t])),
    routesAt,
  };
}
