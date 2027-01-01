/**
 * Plays bots of the island game against each other to check balance.
 *   bun run simulate:island [games] [levels, e.g. easy,medium,hard] [map, or random]
 */
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";
import { islandGame as game, MAP_CHOICES } from "../src/island/module";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const map = MAP_CHOICES.find((choice) => choice === (process.argv[4] ?? "random"));
if (!map) throw new Error(`The maps are ${MAP_CHOICES.join(", ")}`);
const rng = seededRng(7);
const MAX_TURNS = 1000;

const wins = new Map<string, { games: number; wins: number; points: number }>();
const count = (key: string, won: boolean, points: number) => {
  const score = wins.get(key) ?? { games: 0, wins: 0, points: 0 };
  wins.set(key, { games: score.games + 1, wins: score.wins + Number(won), points: score.points + points });
};
const events = new Map<string, number>();
const rounds: number[] = [];
let stuck = 0;
let slowest = 0;

for (let g = 0; g < games; g++) {
  const seats = levels.map((_, i) => levels[(i + g) % levels.length]!);
  let state = game.create({ map }, seats.length, rng);
  let seen = 0;
  while (state.phase !== "finished" && state.turn < MAX_TURNS) {
    const player = seats.findIndex((_, i) => game.mustAct(state, i));
    const started = performance.now();
    const action = game.chooseBotAction(game.viewFor(state, player), seats[player]!, rng);
    slowest = Math.max(slowest, performance.now() - started);
    state = game.apply(state, player, action, rng);
    for (const event of state.log.filter(({ seq }) => seq > seen)) {
      const key =
        event.type === "build"
          ? event.piece
          : event.type === "buyCard"
            ? `buy-${event.card}`
            : event.type === "playCard"
              ? `play-${event.card}`
              : event.type === "bonus"
                ? `${event.bonus}-bonus`
                : event.type;
      events.set(key, (events.get(key) ?? 0) + 1);
    }
    seen = state.log.at(-1)?.seq ?? seen;
  }
  if (!state.results) {
    stuck++;
    continue;
  }
  rounds.push((state.turn - 2 * seats.length) / seats.length);
  for (const { player, rank, points } of state.results) {
    count(seats[player]!, rank === 1, points);
    count(`seat ${1 + ((player - state.first + seats.length) % seats.length)}`, rank === 1, points);
  }
}

rounds.sort((a, b) => a - b);
const at = (part: number) => rounds[Math.floor(part * (rounds.length - 1))]!.toFixed(0);
console.log(`${games} games on ${map} with ${levels.join(", ")}, ${stuck} without an end`);
console.log(`rounds: half of the games within ${at(0.5)}, 90% within ${at(0.9)}, at most ${at(1)}`);
console.log(`slowest decision: ${slowest.toFixed(1)} ms`);
console.log(`per game: ${[...events].map(([key, n]) => `${key} ${(n / games).toFixed(1)}`).join(", ")}`);
console.log(`\n${"".padEnd(10)} wins  points`);
for (const [key, score] of [...wins].sort(([a], [b]) => a.localeCompare(b))) {
  const share = `${((100 * score.wins) / score.games).toFixed(0)}%`;
  console.log(`${key.padEnd(10)} ${share.padStart(4)}  ${(score.points / score.games).toFixed(1).padStart(6)}`);
}
