import type { GameMap, Route } from "../maps";

type Link = Pick<Route, "a" | "b">;

/** Whether two cities are linked using only the given routes. */
export function isConnected(routes: Iterable<Link>, from: string, to: string): boolean {
  const neighbours = new Map<string, string[]>();
  const link = (a: string, b: string) => {
    const list = neighbours.get(a);
    if (list) list.push(b);
    else neighbours.set(a, [b]);
  };
  for (const { a, b } of routes) {
    link(a, b);
    link(b, a);
  }
  const seen = new Set([from]);
  const queue = [from];
  for (let city = queue.pop(); city !== undefined; city = queue.pop()) {
    if (city === to) return true;
    for (const next of neighbours.get(city) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return false;
}

/** Names the network that each city belongs to: linked cities get the same name. */
export function networks(routes: Iterable<Link>): (city: string) => string {
  const parent = new Map<string, string>();
  const root = (city: string) => {
    let name = city;
    for (let up = parent.get(name); up !== undefined; up = parent.get(name)) name = up;
    return name;
  };
  for (const { a, b } of routes) {
    const [x, y] = [root(a), root(b)];
    if (x !== y) parent.set(x, y);
  }
  return root;
}

export interface Path {
  cost: number;
  routes: Route[];
}

/** Dijkstra. `cost` returns Infinity for routes that cannot be used. */
export function shortestPath(
  map: GameMap,
  from: string,
  to: string,
  cost: (route: Route) => number,
): Path | null {
  const best = new Map<string, number>([[from, 0]]);
  const via = new Map<string, { route: Route; previous: string }>();
  const done = new Set<string>();

  while (true) {
    let city: string | null = null;
    let distance = Infinity;
    for (const [id, d] of best) {
      if (!done.has(id) && d < distance) {
        city = id;
        distance = d;
      }
    }
    if (city === null) return null;
    if (city === to) break;
    done.add(city);
    for (const route of map.routesAt.get(city)!) {
      const next = route.a === city ? route.b : route.a;
      const total = distance + cost(route);
      if (total < (best.get(next) ?? Infinity)) {
        best.set(next, total);
        via.set(next, { route, previous: city });
      }
    }
  }

  const routes: Route[] = [];
  for (let city = to; city !== from; ) {
    const step = via.get(city)!;
    routes.push(step.route);
    city = step.previous;
  }
  return { cost: best.get(to)!, routes: routes.reverse() };
}

/** Length of the longest trail: cities may repeat, each route is used once. */
export function longestPath(routes: readonly Route[]): number {
  const at = new Map<string, number[]>();
  routes.forEach((route, i) => {
    for (const end of [route.a, route.b]) {
      const list = at.get(end);
      if (list) list.push(i);
      else at.set(end, [i]);
    }
  });
  const used = new Array<boolean>(routes.length).fill(false);

  const walk = (city: string): number => {
    let longest = 0;
    for (const i of at.get(city)!) {
      if (used[i]) continue;
      const route = routes[i]!;
      used[i] = true;
      longest = Math.max(longest, route.length + walk(route.a === city ? route.b : route.a));
      used[i] = false;
    }
    return longest;
  };

  return Math.max(0, ...[...at.keys()].map(walk));
}
