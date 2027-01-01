import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { isRoundOver, legalMoves, patchesAt, sew, take } from "../engine/board";
import {
  COLUMN_BONUS,
  columnOf,
  MOTIF_BONUS,
  rackSize,
  ROW_BONUS,
  scrapCost,
  SIZE,
} from "../engine/rules";
import { clothBonus, hasFullRow, inColumn, inRow, ofMotif, patchPoints } from "../engine/scoring";
import { MOTIFS, type Action, type Board, type GameView, type PlayerState } from "../types";

interface Skill {
  /** Points by which a move can be misjudged. */
  noise: number;
  /**
   * How many of the best moves are played out until the end of the round. More is not better:
   * moves that look bad only win when the others answer exactly as expected.
   */
  ahead: number;
}

const SKILLS: Record<BotLevel, Skill> = {
  easy: { noise: 5, ahead: 0 },
  medium: { noise: 1, ahead: 0 },
  hard: { noise: 0, ahead: 6 },
};

/** How much of a bonus counts already with this many of the five patches. */
const PROGRESS = [0, 0.04, 0.14, 0.32, 0.6, 1];
/** What it is worth to start the next round. */
const START_VALUE = 0.8;
/** How much the points of the best opponent matter next to your own. */
const RIVAL_WEIGHT = 0.3;

/**
 * Picks a legal action from what a human in the same seat would see. Nothing within a round
 * is hidden or left to chance, so looking ahead is not cheating.
 */
export function chooseBotAction(view: GameView, level: BotLevel, rng: Rng): Action {
  const { noise, ahead } = SKILLS[level];
  const me = view.you.index;
  const moves = rankMoves(view, me, () => (rng() - 0.5) * 2 * noise);
  if (ahead === 0) return moves[0]!;
  return best(moves.slice(0, ahead), (move) => playOut(view, me, move));
}

function best<T>(items: readonly T[], valueOf: (item: T) => number): T {
  let top: T = items[0]!;
  let highest = -Infinity;
  for (const item of items) {
    const value = valueOf(item);
    if (value <= highest) continue;
    highest = value;
    top = item;
  }
  return top;
}

function rankMoves(board: Board, player: number, noise: () => number): Action[] {
  const cloth = clothSoon(board.players[player]!);
  return legalMoves(board, player)
    .map((move) => ({ move, value: moveValue(board, player, cloth, move) + noise() }))
    .sort((a, b) => b.value - a.value)
    .map(({ move }) => move);
}

/** The cloth with everything on it that is certain to be sewn at the end of this round. */
function clothSoon({ cloth, racks }: PlayerState): PlayerState["cloth"] {
  return cloth.map((places, row) => {
    const { motif, count } = racks[row]!;
    return motif && count === rackSize(row) ? places.with(columnOf(row, motif), motif) : places;
  });
}

/** Judges a move on its own, without the answers of the others. */
function moveValue(
  board: Board,
  player: number,
  cloth: PlayerState["cloth"],
  { from, motif, rack }: Action,
): number {
  const { racks, scraps } = board.players[player]!;
  const count = patchesAt(board, from).filter((patch) => patch === motif).length;
  const canting = from === "table" && board.canting;
  const cost = (scrapped: number) =>
    scrapCost(scraps.length + scrapped + (canting ? 1 : 0)) - scrapCost(scraps.length);
  const start = canting ? START_VALUE : 0;
  if (rack === null) return start - cost(count);

  const size = rackSize(rack);
  const filled = Math.min(size, racks[rack]!.count + count);
  const scrapped = racks[rack]!.count + count - filled;
  const column = columnOf(rack, motif);
  const reward =
    patchPoints(cloth, rack, column) +
    ROW_BONUS * step(inRow(cloth, rack)) +
    COLUMN_BONUS * step(inColumn(cloth, column)) +
    MOTIF_BONUS * step(ofMotif(cloth, motif));
  // A rack that is not full yet may still be finished, but it also blocks the other motifs.
  const chance = filled === size ? 1 : 0.55 * (filled / size);
  return start + reward * chance + 0.15 * (filled - racks[rack]!.count) - cost(scrapped);
}

/** What one more patch adds to a bonus. */
function step(patches: number): number {
  return PROGRESS[patches + 1]! - PROGRESS[patches]!;
}

/** Plays the round to its end with sensible moves for everyone, and judges how it turns out. */
function playOut(view: Board, me: number, move: Action): number {
  const board = copyBoard(view);
  take(board, me, move);
  let player = me;
  while (!isRoundOver(board)) {
    player = (player + 1) % board.players.length;
    take(board, player, bestMove(board, player));
  }
  const starter = board.players.findIndex(({ scraps }) => scraps.includes("canting"));
  for (const each of board.players) sew(each);
  const finished = board.players.some(hasFullRow);
  const values = board.players.map((each, i) =>
    finished
      ? each.points + clothBonus(each.cloth).bonus
      : outlook(each) + (i === starter ? START_VALUE : 0),
  );
  return values[me]! - RIVAL_WEIGHT * Math.max(...values.filter((_, i) => i !== me));
}

function bestMove(board: Board, player: number): Action {
  const cloth = clothSoon(board.players[player]!);
  return best(legalMoves(board, player), (move) => moveValue(board, player, cloth, move));
}

/** Points so far, and what the cloth and the racks promise for later rounds. */
function outlook({ points, cloth, racks }: PlayerState): number {
  let value = points;
  for (let i = 0; i < SIZE; i++) {
    value += ROW_BONUS * PROGRESS[inRow(cloth, i)]!;
    value += COLUMN_BONUS * PROGRESS[inColumn(cloth, i)]!;
    value += MOTIF_BONUS * PROGRESS[ofMotif(cloth, MOTIFS[i]!)]!;
    const { motif, count } = racks[i]!;
    if (motif) value += patchPoints(cloth, i, columnOf(i, motif)) * 0.7 * (count / rackSize(i));
  }
  return value;
}

/** Much faster than structuredClone, and `take` and `sew` replace racks instead of changing them. */
function copyBoard({ trays, table, canting, players }: Board): Board {
  return {
    trays: [...trays],
    table: [...table],
    canting,
    players: players.map(({ points, racks, cloth, scraps }) => ({
      points,
      racks: [...racks],
      cloth: cloth.map((row) => [...row]),
      scraps: [...scraps],
    })),
  };
}
