/**
 * Plays bots of the batik game against each other to check balance.
 *   bun run simulate:batik [games] [levels, e.g. easy,medium,hard]
 */
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";
import { batikGame as game } from "../src/batik/module";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const rng = seededRng(7);
const stats = levels.map(() => ({ wins: 0, total: 0, rows: 0, columns: 0, motifs: 0, lost: 0 }));
const total = { rounds: 0, turns: 0, thinking: 0, slowest: 0, starterWins: 0 };

for (let g = 0; g < games; g++) {
  // Rotate seats so that turn order does not favour one level.
  const seats = levels.map((_, i) => (i + g) % levels.length);
  let state = game.create({}, levels.length, rng);
  const first = state.starter;
  while (state.phase !== "finished") {
    const player = state.current;
    const started = performance.now();
    const action = game.chooseBotAction(game.viewFor(state, player), levels[seats[player]!]!, rng);
    const time = performance.now() - started;
    total.thinking += time;
    total.slowest = Math.max(total.slowest, time);
    const seen = state.log.at(-1)!.seq;
    state = game.apply(state, player, action, rng);
    for (const event of state.log) {
      if (event.seq > seen && event.type === "sew") stats[seats[event.player]!]!.lost += event.lost;
    }
    if (state.round > 100) throw new Error("Game does not end");
  }
  total.rounds += state.round;
  total.turns += state.turn - 1;
  for (const { player, rank, ...result } of state.results!) {
    const s = stats[seats[player]!]!;
    if (rank === 1) s.wins++;
    if (rank === 1 && player === first) total.starterWins++;
    s.total += result.total;
    s.rows += result.rows;
    s.columns += result.columns;
    s.motifs += result.motifs;
  }
}

const per = (value: number, count: number, digits = 1) => (value / count).toFixed(digits);
console.log(`${games} games, ${per(total.rounds, games)} rounds and ${per(total.turns, games, 0)} turns each`);
console.log(`thinking: ${per(total.thinking, total.turns, 2)} ms per turn, at most ${total.slowest.toFixed(0)} ms`);
console.log(`the first player wins ${per(100 * total.starterWins, games, 0)}%`);
console.table(
  stats.map((s, i) => ({
    level: levels[i],
    "win %": per(100 * s.wins, games),
    "avg points": per(s.total, games),
    "lost to scraps": per(s.lost, games),
    rows: per(s.rows, games, 2),
    columns: per(s.columns, games, 2),
    motifs: per(s.motifs, games, 2),
  })),
);
