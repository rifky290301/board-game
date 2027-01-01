/**
 * Plays bots of Jengges against each other to check balance.
 *   bun run simulate:jengges [games] [levels, e.g. easy,medium,hard] [target] [discards taken at once] [cards at the start]
 */
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";
import { jenggesGame as game } from "../src/jengges/module";
import type { HandSize, Target, TakeLimit } from "../src/jengges/types";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const target = Number(process.argv[4] ?? 500) as Target;
const take = Number(process.argv[5] ?? 4) as TakeLimit;
const hand = Number(process.argv[6] ?? 7) as HandSize;
const rng = seededRng(7);
const stats = levels.map(() => ({ wins: 0, total: 0, closes: 0, bonus: 0, plus: 0, minus: 0, thinking: 0, moves: 0, slowest: 0 }));
const total = { rounds: 0, turns: 0, empty: 0, starterCloses: 0, taken: [0, 0, 0, 0, 0] };

for (let g = 0; g < games; g++) {
  // Rotate seats so that turn order does not favour one level.
  const seats = levels.map((_, i) => (i + g) % levels.length);
  let state = game.create({ target, hand, take }, levels.length, rng);
  while (state.phase !== "finished") {
    const player = state.players.findIndex((_, i) => game.mustAct(state, i));
    const s = stats[seats[player]!]!;
    const view = game.viewFor(state, player);
    const started = performance.now();
    const action = game.chooseBotAction(view, levels[seats[player]!]!, rng);
    const time = performance.now() - started;
    if (state.phase === "playing") {
      s.thinking += time;
      s.moves++;
      s.slowest = Math.max(s.slowest, time);
    }
    if (action.type === "take") total.taken[action.count]!++;
    if (action.type === "draw") total.taken[0]!++;
    const { phase, starter } = state;
    state = game.apply(state, player, action, rng);
    if (action.type === "discard" || action.type === "close") total.turns++;
    if (phase === "playing" && state.outcome) {
      const { closer, scores } = state.outcome;
      if (closer === null) total.empty++;
      if (closer === starter) total.starterCloses++;
      scores.forEach(({ plus, minus, bonus }, i) => {
        const each = stats[seats[i]!]!;
        each.plus += plus;
        each.minus += minus;
        each.bonus += bonus;
      });
    }
    if (state.round > 2000) throw new Error("Game does not end");
  }
  total.rounds += state.round;
  for (const { player, rank, ...result } of state.results!) {
    const s = stats[seats[player]!]!;
    if (rank === 1) s.wins++;
    s.total += result.total;
    s.closes += result.closes;
  }
}

const per = (value: number, count: number, digits = 1) => (value / count).toFixed(digits);
console.log(`${games} games to ${target} with ${hand} cards, ${per(total.rounds, games)} rounds each, ${per(total.turns, total.rounds * levels.length)} turns per player and round`);
console.log(`the closed pile runs out in ${per(100 * total.empty, total.rounds)}% of the rounds, whoever starts closes ${per(100 * total.starterCloses, total.rounds)}%`);
console.log(`cards come from the closed pile ${total.taken[0]} times, and 1, 2, 3 or 4 discards are taken ${total.taken.slice(1).join(", ")} times`);
console.table(
  stats.map((s, i) => ({
    level: levels[i],
    "win %": per(100 * s.wins, games),
    "avg points": per(s.total, games, 0),
    "closes %": per(100 * s.closes, total.rounds),
    "bonus per close": per(s.bonus, s.closes, 0),
    "plus per round": per(s.plus, total.rounds),
    "minus per round": per(s.minus, total.rounds),
    "ms per move": per(s.thinking, s.moves, 2),
    "slowest ms": s.slowest.toFixed(0),
  })),
);
