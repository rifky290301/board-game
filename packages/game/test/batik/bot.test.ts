import { describe, expect, test } from "bun:test";
import { legalMoves, MOTIFS } from "../../src/batik";
import { batikGame as game } from "../../src/batik/module";
import { BOT_LEVELS, type BotLevel } from "../../src/core/game";
import { seededRng } from "../../src/core/rng";
import { countPatches, gameWith, rng, take } from "./helpers";

/** Plays a whole game and returns how often each seat came first. */
function play(levels: BotLevel[], seed: number) {
  const random = seededRng(seed);
  let state = game.create({}, levels.length, random);
  while (state.phase !== "finished") {
    const player = state.current;
    const action = game.chooseBotAction(game.viewFor(state, player), levels[player]!, random);
    expect(game.action.safeParse(action).success).toBe(true);
    state = game.apply(state, player, action, random);
    expect(countPatches(state)).toEqual(Object.fromEntries(MOTIFS.map((motif) => [motif, 20])));
    expect(state.round).toBeLessThan(50);
  }
  return state;
}

describe("bots", () => {
  test("play legal moves until the end, and no patch gets lost", () => {
    for (const playerCount of [2, 3, 4]) {
      for (const level of BOT_LEVELS) {
        for (let seed = 0; seed < 5; seed++) {
          const { results, round } = play(Array<BotLevel>(playerCount).fill(level), seed);
          expect(results).toHaveLength(playerCount);
          // A row takes five patches, and every rack gives one per round.
          expect(round).toBeGreaterThanOrEqual(5);
        }
      }
    }
  });

  test("win more often at a higher level", () => {
    const wins = { easy: 0, medium: 0, hard: 0 };
    for (let seed = 0; seed < 60; seed++) {
      const levels = BOT_LEVELS.map((_, i) => BOT_LEVELS[(i + seed) % 3]!);
      for (const { player, rank } of play(levels, seed).results!) if (rank === 1) wins[levels[player]!]++;
    }
    expect(wins.hard).toBeGreaterThan(wins.medium);
    expect(wins.medium).toBeGreaterThan(wins.easy);
  });

  test("do not change the view they think about", () => {
    const view = game.viewFor(gameWith([["kawung", "parang", "parang"], ["garing", "kawung"]]), 0);
    const before = structuredClone(view);
    game.chooseBotAction(view, "hard", rng);
    expect(view).toEqual(before);
  });
});

test("the simple moves for when a bot fails are all legal", () => {
  const state = gameWith([["kawung", "parang"]], { table: ["garing"] });
  state.players[0]!.racks.forEach((rack, i) => Object.assign(rack, { motif: "megamendung", count: i + 1 }));
  const moves = game.fallbackActions(state, 0);
  expect(moves).toEqual(legalMoves(state, 0));
  expect(moves).toEqual([take(0, "kawung", null), take(0, "parang", null), take("table", "garing", null)]);
  for (const move of moves) expect(() => game.apply(state, 0, move, rng)).not.toThrow();
});

test("the module only accepts actions of the right form", () => {
  const valid = (action: unknown) => game.action.safeParse(action).success;
  expect(valid(take("table", "kawung", null))).toBe(true);
  expect(valid(take(8, "garing", 4))).toBe(true);
  expect(valid(take(9, "garing", 4))).toBe(false);
  expect(valid(take(0, "garing", 5))).toBe(false);
  expect(valid({ ...take(0, "garing", 0), motif: "polos" })).toBe(false);
  expect(valid({ type: "take", from: 0, motif: "garing" })).toBe(false);
});
