/**
 * Plays bots against each other to check balance.
 *   bun run simulate [games] [levels, e.g. easy,medium,hard] [tunnels]
 */
import { applyAction, chooseBotAction, createGame, mustAct, viewFor, type BotLevel } from "../src";
import { seededRng } from "../src/rng";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const tunnels = process.argv[4] === "tunnels";
const rng = seededRng(7);
const stats = levels.map(() => ({ wins: 0, total: 0, done: 0, tickets: 0, longest: 0 }));
const digs = { tried: 0, failed: 0 };
let turns = 0;
let slowest = 0;

for (let g = 0; g < games; g++) {
  // Rotate seats so that turn order does not favour one level.
  const seats = levels.map((_, i) => (i + g) % levels.length);
  let state = createGame({ mapId: "jakarta", playerCount: levels.length, tunnels, rng });
  while (state.phase !== "finished") {
    const player = seats.findIndex((_, i) => mustAct(state, i));
    const started = performance.now();
    const action = chooseBotAction(viewFor(state, player), levels[seats[player]!]!, rng);
    slowest = Math.max(slowest, performance.now() - started);
    const seen = state.log.at(-1)?.seq ?? 0;
    state = applyAction(state, player, action, rng);
    for (const event of state.log.filter((e) => e.seq > seen)) {
      if (event.type === "tunnel") digs.tried++;
      if (event.type === "tunnelFailed") digs.failed++;
    }
    if (state.turn > 1000) throw new Error("Game does not end");
  }
  turns += state.turn;
  for (const result of state.results!) {
    const s = stats[seats[result.player]!]!;
    if (result.rank === 1) s.wins++;
    s.total += result.total;
    s.tickets += result.tickets.length;
    s.done += result.tickets.filter((t) => t.completed).length;
    s.longest += result.longestPathBonus > 0 ? 1 : 0;
  }
}

console.log(`${games} games, ${(turns / games).toFixed(0)} turns each, slowest move ${slowest.toFixed(0)} ms`);
if (tunnels) {
  const perGame = (digs.tried / games).toFixed(1);
  const failed = ((100 * digs.failed) / digs.tried).toFixed(0);
  console.log(`${perGame} tunnels tried per game, ${failed}% failed`);
}
console.table(
  stats.map((s, i) => ({
    level: levels[i],
    "win %": ((100 * s.wins) / games).toFixed(1),
    "avg points": (s.total / games).toFixed(1),
    "tickets done": `${(s.done / games).toFixed(1)} / ${(s.tickets / games).toFixed(1)}`,
    "longest path %": ((100 * s.longest) / games).toFixed(0),
  })),
);
