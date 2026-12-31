/**
 * Plays bots of the train game against each other to check balance.
 *   bun run simulate [games] [levels, e.g. easy,medium,hard] [tunnels] [stations] [jabar, jateng, jatim, bali or banten]
 */
import {
  applyAction,
  chooseBotAction,
  createGame,
  DEFAULT_MAP_ID,
  MAP_IDS,
  mustAct,
  viewFor,
} from "../src/train";
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const options = process.argv.slice(4);
const mapId = MAP_IDS.find((id) => options.includes(id)) ?? DEFAULT_MAP_ID;
const tunnels = options.includes("tunnels");
const stations = options.includes("stations");
const rng = seededRng(7);
const stats = levels.map(() => ({ wins: 0, total: 0, done: 0, tickets: 0, longest: 0, stations: 0, used: 0 }));
const digs = { tried: 0, failed: 0 };
let turns = 0;
let slowest = 0;

for (let g = 0; g < games; g++) {
  // Rotate seats so that turn order does not favour one level.
  const seats = levels.map((_, i) => (i + g) % levels.length);
  let state = createGame({ mapId, playerCount: levels.length, tunnels, stations, rng });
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
    s.stations += Object.values(state.stationOwners).filter((p) => p === result.player).length;
    s.used += result.borrowed.length;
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
    ...(stations && {
      "stations used": `${(s.used / games).toFixed(2)} / ${(s.stations / games).toFixed(2)}`,
    }),
  })),
);
