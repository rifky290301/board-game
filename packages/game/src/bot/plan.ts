import { isConnected, shortestPath } from "../engine/graph";
import { isRouteOpen, isTunnel, routePoints, shuffle } from "../engine/rules";
import type { GameMap, Route, Ticket } from "../maps";
import type { GameView, Rng } from "../types";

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
    open: new Set(
      map.routes
        .filter((r) => isRouteOpen(map, view.owners, view.players.length, me, r))
        .map((r) => r.id),
    ),
  };
}

/** Links tickets one by one, each reusing the track laid for the ones before it. */
function linkInOrder(board: Board, tickets: readonly Ticket[], ownedIds: ReadonlySet<string>): Plan {
  const planned = new Map<string, Route>();
  let trains = 0;
  const completed: Ticket[] = [];
  let value = 0;

  for (const ticket of tickets) {
    const path = shortestPath(board.map, ticket.a, ticket.b, (route) => {
      if (ownedIds.has(route.id) || planned.has(route.id)) return 0;
      if (!board.open.has(route.id)) return Infinity;
      // The small constant prefers fewer, longer routes: they score more per train.
      // A tunnel also costs about 0.7 extra cards on average.
      return route.length + 0.35 + (isTunnel(board.view, route) ? 0.7 : 0);
    });
    const missing =
      path?.routes.filter((r) => !ownedIds.has(r.id) && !planned.has(r.id)) ?? [];
    const cost = missing.reduce((sum, r) => sum + r.length, 0);
    if (!path || trains + cost > board.trains) {
      value -= ticket.points;
      continue;
    }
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
  const score = (plan: Plan) => plan.value - plan.trains * 0.6;

  let best = linkInOrder(board, byPoints, ownedIds);
  if (tickets.length < 2) return best;
  for (let i = 1; i < orders; i++) {
    const plan = linkInOrder(board, shuffle(tickets, rng), ownedIds);
    if (score(plan) > score(best)) best = plan;
  }
  return best;
}

export function isTicketDone(board: Board, ticket: Ticket): boolean {
  return isConnected(board.mine, ticket.a, ticket.b);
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
  const owned = new Set(board.mine.map((r) => r.id));
  const path = shortestPath(board.map, route.a, route.b, (r) => {
    if (r.id === route.id || r.id === route.twin) return Infinity;
    if (owned.has(r.id)) return 0;
    return board.open.has(r.id) ? r.length : Infinity;
  });
  return path ? Math.max(0, path.cost - route.length) : 20;
}
