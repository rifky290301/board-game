import { expect } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { MOTIFS, RuleError, type Action, type GameState, type Motif, type PlayerState, type RuleErrorCode } from "../../src/batik";
import { applyAction, createGame } from "../../src/batik/engine/game";

export const rng = seededRng(1);

/** A game in which player 0 is to move, with these patches instead of the ones that were dealt. */
export function gameWith(trays: Motif[][], { table = [], players = 2 }: { table?: Motif[]; players?: number } = {}) {
  const state = createGame({ playerCount: players, rng });
  return { ...state, current: 0, starter: 0, trays, table };
}

export const take = (from: Action["from"], motif: Motif, rack: number | null): Action => ({
  type: "take",
  from,
  motif,
  rack,
});

export const act = (state: GameState, player: number, action: Action) => applyAction(state, player, action, rng);

export function expectError(code: RuleErrorCode, run: () => unknown) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(RuleError);
    expect((error as RuleError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code}`);
}

/** Draws a cloth as text, where any letter but a dot is a patch. */
export function clothOf(...rows: string[]): PlayerState["cloth"] {
  return rows.map((row, r) => [...row].map((c, column) => (c === "." ? null : MOTIFS[(column + 2 * r) % 5]!)));
}

/** Every patch in the game, wherever it is. */
export function countPatches({ bag, used, trays, table, players }: GameState): Record<string, number> {
  const all = [
    ...bag,
    ...used,
    ...trays.flat(),
    ...table,
    ...players.flatMap(({ racks, cloth, scraps }) => [
      ...racks.flatMap(({ motif, count }) => Array<Motif | null>(count).fill(motif)),
      ...cloth.flat().filter(Boolean),
      ...scraps.filter((scrap) => scrap !== "canting"),
    ]),
  ];
  return Object.fromEntries(MOTIFS.map((motif) => [motif, all.filter((each) => each === motif).length]));
}
