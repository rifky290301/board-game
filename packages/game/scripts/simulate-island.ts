/**
 * Plays bots of the island game against each other.
 *   bun run simulate:island [games] [levels, e.g. easy,medium,hard]
 */
import type { BotLevel } from "../src/core/game";
import { seededRng } from "../src/core/rng";
import { islandGame as game } from "../src/island/module";

const games = Number(process.argv[2] ?? 200);
const levels = (process.argv[3] ?? "easy,medium,hard").split(",") as BotLevel[];
const rng = seededRng(7);
let turns = 0;

for (let g = 0; g < games; g++) {
  let state = game.create({}, levels.length, rng);
  while (state.phase !== "finished") {
    const player = state.current;
    const action = game.chooseBotAction(game.viewFor(state, player), levels[player]!, rng);
    state = game.apply(state, player, action, rng);
  }
  turns += state.turn;
}

console.log(`${games} games with ${levels.join(", ")}`);
console.log(`turns per game: ${(turns / games).toFixed(1)}`);
