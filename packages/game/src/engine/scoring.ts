import type { GameMap, Route } from "../maps";
import type { GameState, PlayerResult } from "../types";
import { isConnected, longestPath, networks } from "./graph";
import { LONGEST_PATH_BONUS, STATION_POINTS } from "./rules";

export function routesOf(map: GameMap, owners: Record<string, number>, player: number): Route[] {
  return map.routes.filter((route) => owners[route.id] === player);
}

export interface Loan {
  /** Where the station stands. */
  cityId: string;
  route: Route;
}

/** The routes of rivals that a station in this city could be used for. */
export function rivalRoutesAt(
  map: GameMap,
  owners: Record<string, number>,
  player: number,
  cityId: string,
): Route[] {
  const seen = new Set<string>();
  return map.routesAt.get(cityId)!.filter((route) => {
    const owner = owners[route.id];
    const pair = `${route.a}-${route.b}`;
    // Both halves of a double route lead to the same place.
    if (owner === undefined || owner === player || seen.has(pair)) return false;
    seen.add(pair);
    return true;
  });
}

/**
 * Every station lets its owner use one rival route into its city. Finds the choice
 * that completes the most valuable tickets, borrowing no more than needed.
 */
export function borrowRoutes(
  map: GameMap,
  game: Pick<GameState, "owners" | "stationOwners">,
  player: number,
  ticketIds: readonly string[],
): Loan[] {
  const cities = Object.keys(game.stationOwners).filter((c) => game.stationOwners[c] === player);
  if (cities.length === 0) return [];
  // Only links between the player's separate networks matter, which keeps this fast.
  const network = networks(routesOf(map, game.owners, player));
  const open = ticketIds
    .map((id) => map.ticket.get(id)!)
    .map((t) => ({ a: network(t.a), b: network(t.b), points: t.points }))
    .filter((t) => t.a !== t.b);
  const choices = cities.map((cityId) =>
    rivalRoutesAt(map, game.owners, player, cityId)
      .map((route) => ({ cityId, route, a: network(route.a), b: network(route.b) }))
      .filter((loan) => loan.a !== loan.b),
  );

  type Option = (typeof choices)[number][number];
  let best: { points: number; loans: Option[] } = { points: 0, loans: [] };
  const search = (station: number, loans: Option[]) => {
    if (station < choices.length) {
      search(station + 1, loans);
      for (const loan of choices[station]!) search(station + 1, [...loans, loan]);
      return;
    }
    const points = open.reduce((sum, t) => sum + (isConnected(loans, t.a, t.b) ? t.points : 0), 0);
    const better = points - best.points || best.loans.length - loans.length;
    if (better > 0) best = { points, loans };
  };
  search(0, []);
  return best.loans.map(({ cityId, route }) => ({ cityId, route }));
}

export function scoreGame(map: GameMap, state: GameState): PlayerResult[] {
  const results = state.players.map((player, index): PlayerResult => {
    const routes = routesOf(map, state.owners, index);
    const loans = borrowRoutes(map, state, index, player.tickets);
    const usable = [...routes, ...loans.map((loan) => loan.route)];
    const tickets = player.tickets.map((id) => {
      const ticket = map.ticket.get(id)!;
      return { id, completed: isConnected(usable, ticket.a, ticket.b) };
    });
    return {
      player: index,
      rank: 0,
      routePoints: player.routePoints,
      tickets,
      ticketPoints: tickets.reduce((sum, { id, completed }) => {
        const { points } = map.ticket.get(id)!;
        return sum + (completed ? points : -points);
      }, 0),
      stationPoints: player.stationsLeft * STATION_POINTS,
      borrowed: loans.map(({ cityId, route }) => ({ cityId, routeId: route.id })),
      // Borrowed routes do not count here.
      longestPath: longestPath(routes),
      longestPathBonus: 0,
      total: 0,
    };
  });

  const longest = Math.max(...results.map((r) => r.longestPath));
  for (const result of results) {
    if (longest > 0 && result.longestPath === longest) result.longestPathBonus = LONGEST_PATH_BONUS;
    result.total =
      result.routePoints + result.ticketPoints + result.stationPoints + result.longestPathBonus;
  }

  // Ties: most completed tickets, then the longest path. Still equal means a shared rank.
  const completed = (r: PlayerResult) => r.tickets.filter((t) => t.completed).length;
  const compare = (x: PlayerResult, y: PlayerResult) =>
    y.total - x.total || completed(y) - completed(x) || y.longestPathBonus - x.longestPathBonus;
  results.sort(compare);
  results.forEach((result, i) => {
    const previous = results[i - 1];
    result.rank = previous && compare(previous, result) === 0 ? previous.rank : i + 1;
  });
  return results;
}
