/**
 * Plays bots of the restaurant game against each other to check balance.
 *   bun run simulate:restaurant [games] [levels, e.g. easy,medium,hard]
 */
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";
import { restaurantGame as game } from "../src/restaurant/module";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const rng = seededRng(7);

interface Score {
  games: number;
  wins: number;
  points: number;
}
const scores = { level: new Map<string, Score>(), restaurant: new Map<string, Score>(), chef: new Map<string, Score>() };
const count = (table: Map<string, Score>, key: string, won: boolean, points: number) => {
  const score = table.get(key) ?? { games: 0, wins: 0, points: 0 };
  score.games++;
  score.points += points;
  if (won) score.wins++;
  table.set(key, score);
};
const total = { days: 0, actions: 0, dishes: 0, longest: 0, slowest: 0 };

for (let g = 0; g < games; g++) {
  const seats = levels.map((_, i) => levels[(i + g) % levels.length]!);
  let state = game.create({}, seats.length, rng);
  while (state.phase !== "finished") {
    const waiting = seats.flatMap((_, i) => (game.mustAct(state, i) ? [i] : []));
    // Everyone acts at the same time, so nobody should always be first.
    const player = waiting[Math.floor(rng() * waiting.length)]!;
    const started = performance.now();
    const action = game.chooseBotAction(game.viewFor(state, player), seats[player]!, rng);
    total.slowest = Math.max(total.slowest, performance.now() - started);
    state = game.apply(state, player, action, rng);
    total.actions++;
    if (state.day > 200) throw new Error("Game does not end");
  }
  total.days += state.day;
  total.longest = Math.max(total.longest, state.day);
  for (const { player, rank, points, gourmet, basic } of state.results!) {
    const { cuisine, chef } = state.players[player]!;
    total.dishes += gourmet + basic;
    count(scores.level, seats[player]!, rank === 1, points);
    count(scores.restaurant, cuisine, rank === 1, points);
    count(scores.chef, chef!, rank === 1, points);
  }
}

console.log(`${games} games with ${levels.join(", ")}`);
console.log(`days per game: ${(total.days / games).toFixed(1)}, at most ${total.longest}`);
console.log(`dishes per player: ${(total.dishes / games / levels.length).toFixed(1)}`);
console.log(`actions per game: ${(total.actions / games).toFixed(0)}`);
console.log(`slowest decision: ${total.slowest.toFixed(1)} ms`);
for (const [name, table] of Object.entries(scores)) {
  console.log(`\n${name.padEnd(18)} wins  points`);
  for (const [key, s] of [...table].sort((a, b) => b[1].wins / b[1].games - a[1].wins / a[1].games)) {
    const wins = `${((100 * s.wins) / s.games).toFixed(0)}%`;
    console.log(`${key.padEnd(18)} ${wins.padStart(4)}  ${(s.points / s.games).toFixed(1).padStart(6)}`);
  }
}
