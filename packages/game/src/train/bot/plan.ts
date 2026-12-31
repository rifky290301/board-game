import { shuffle, type Rng } from "../../core/rng";
import { isConnected, shortestPath } from "../engine/graph";
import { isRouteOpen, isTunnel, routePoints } from "../engine/rules";
import { borrowRoutes, type Loan } from "../engine/scoring";
import type { GameMap, Route, Ticket } from "../maps";
import type { GameView } from "../types";

export interface Plan {
  /** Unbuilt routes that complete the reachable tickets. */
  routes: Route[];
  trains: number;
  /** Tickets this plan completes, including those already done. */
  completed: Ticket[];
  /** Expected points: routes to build, plus or minus every ticket. */
  value: number;
}

/** Views of the board that the planner needs again and again. */
export interface Board {
  map: GameMap;
  view: GameView;
  me: number;
  trains: number;
  mine: Route[];
  /** Rival routes that this bot's stations already complete tickets with. */
  loans: Loan[];
  /** Cities with one of this bot's stations. */
  stations: string[];
  open: Set<string>;
}

export function readBoard(map: GameMap, view: GameView): Board {
  const me = view.you.index;
  return {
    map,
    view,
    me,
    trains: view.players[me]!.trains,
    mine: map.routes.filter((r) => view.owners[r.id] === me),
    loans: borrowRoutes(map, view, me, view.you.tickets),
    stations: Object.keys(view.stationOwners).filter((c) => view.stationOwners[c] === me),
    open: new Set(
      map.routes
        .filter((r) => isRouteOpen(map, view.owners, view.players.length, me, r))
        .map((r) => r.id),
    ),
  };
}

/** Own routes plus the ones borrowed through stations. */
export function usableRoutes(board: Board): Route[] {
  return [...board.mine, ...board.loans.map((loan) => loan.route)];
}

/** The station that can still be used for this rival route, if there is one. */
function freeStation(board: Board, used: ReadonlyMap<string, string>, route: Route) {
  if (board.view.owners[route.id] === undefined) return undefined;
  return board.stations.find((c) => !used.has(c) && (c === route.a || c === route.b));
}

/** Links tickets one by one, each reusing the track laid for the ones before it. */
function linkInOrder(board: Board, tickets: readonly Ticket[], ownedIds: ReadonlySet<string>): Plan {
  const planned = new Map<string, Route>();
  let trains = 0;
  const completed: Ticket[] = [];
  let value = 0;
  /** Which rival route each station is used for. */
  let used = new Map(board.loans.map(({ cityId, route }) => [cityId, route.id]));

  for (const ticket of tickets) {
    const borrowed = new Set(used.values());
    const refused = new Set<string>();
    const free = (id: string) => ownedIds.has(id) || planned.has(id) || borrowed.has(id);
    const find = () =>
      shortestPath(board.map, ticket.a, ticket.b, (route) => {
        if (free(route.id)) return 0;
        if (freeStation(board, used, route) && !refused.has(route.id)) return 0.1;
        if (!board.open.has(route.id)) return Infinity;
        // The small constant prefers fewer, longer routes: they score more per train.
        // A tunnel also costs about 0.7 extra cards on average.
        return route.length + 0.35 + (isTunnel(board.view, route) ? 0.7 : 0);
      });

    let path = find();
    let next = used;
    while (path) {
      next = new Map(used);
      // One station serves one route, which the search itself cannot see.
      const excess = path.routes.find((route) => {
        if (free(route.id) || board.open.has(route.id)) return false;
        const station = freeStation(board, next, route);
        if (station) next.set(station, route.id);
        return !station;
      });
      if (!excess) break;
      refused.add(excess.id);
      path = find();
    }
    const missing = path?.routes.filter((r) => !free(r.id) && board.open.has(r.id)) ?? [];
    const cost = missing.reduce((sum, r) => sum + r.length, 0);
    if (!path || trains + cost > board.trains) {
      value -= ticket.points;
      continue;
    }
    used = next;
    trains += cost;
    completed.push(ticket);
    value += ticket.points;
    for (const route of missing) {
      planned.set(route.id, route);
      value += routePoints(route.length);
    }
  }
  return { routes: [...planned.values()], trains, completed, value };
}

/** Points of a plan, minus what its trains could have earned elsewhere. */
export function planScore(plan: Plan): number {
  return plan.value - plan.trains * 0.6;
}

/**
 * Finds a network for the tickets. The order in which tickets are linked changes
 * the total length, so stronger bots try more orders and keep the best.
 */
export function planTickets(
  board: Board,
  tickets: readonly Ticket[],
  orders: number,
  rng: Rng,
): Plan {
  const ownedIds = new Set(board.mine.map((r) => r.id));
  const byPoints = [...tickets].sort((x, y) => y.points - x.points);
  let best = linkInOrder(board, byPoints, ownedIds);
  if (tickets.length < 2) return best;
  for (let i = 1; i < orders; i++) {
    const plan = linkInOrder(board, shuffle(tickets, rng), ownedIds);
    if (planScore(plan) > planScore(best)) best = plan;
  }
  return best;
}

export function isTicketDone(board: Board, ticket: Ticket): boolean {
  return isConnected(usableRoutes(board), ticket.a, ticket.b);
}

export function openTickets(board: Board): Ticket[] {
  return board.view.you.tickets
    .map((id) => board.map.ticket.get(id)!)
    .filter((ticket) => !isTicketDone(board, ticket));
}

/** Extra trains needed to go around a route if someone else takes it. */
export function detour(board: Board, route: Route): number {
  const twinOpen =
    route.twin !== null &&
    board.view.players.length > 3 &&
    board.view.owners[route.twin] === undefined;
  if (twinOpen) return 0;
  const owned = new Set(usableRoutes(board).map((r) => r.id));
  const path = shortestPath(board.map, route.a, route.b, (r) => {
    if (r.id === route.id || r.id === route.twin) return Infinity;
    if (owned.has(r.id)) return 0;
    return board.open.has(r.id) ? r.length : Infinity;
  });
  return path ? Math.max(0, path.cost - route.length) : 20;
}
