import type { GameMap, Route } from "../maps";
import type { GameState, PlayerResult } from "../types";
import { isConnected, longestPath } from "./graph";
import { LONGEST_PATH_BONUS } from "./rules";

export function routesOf(map: GameMap, owners: Record<string, number>, player: number): Route[] {
  return map.routes.filter((route) => owners[route.id] === player);
}

export function scoreGame(map: GameMap, state: GameState): PlayerResult[] {
  const results = state.players.map((player, index): PlayerResult => {
    const routes = routesOf(map, state.owners, index);
    const tickets = player.tickets.map((id) => {
      const ticket = map.ticket.get(id)!;
      return { id, completed: isConnected(routes, ticket.a, ticket.b) };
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
      longestPath: longestPath(routes),
      longestPathBonus: 0,
      total: 0,
    };
  });

  const longest = Math.max(...results.map((r) => r.longestPath));
  for (const result of results) {
    if (longest > 0 && result.longestPath === longest) result.longestPathBonus = LONGEST_PATH_BONUS;
    result.total = result.routePoints + result.ticketPoints + result.longestPathBonus;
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
