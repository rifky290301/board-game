import { MOTIFS, type Motif, type PlayerResult, type PlayerState } from "../types";
import { COLUMN_BONUS, columnOf, MOTIF_BONUS, ROW_BONUS, SIZE } from "./rules";

type Cloth = PlayerState["cloth"];

const PLACES = Array.from({ length: SIZE }, (_, i) => i);

/** Patches in a line with this one, without a gap, including itself. */
function lineLength(cloth: Cloth, row: number, column: number, down: number, right: number): number {
  let length = 1;
  for (const way of [1, -1]) {
    let r = row + way * down;
    let c = column + way * right;
    while (cloth[r]?.[c]) {
      length++;
      r += way * down;
      c += way * right;
    }
  }
  return length;
}

/** Points for a patch that has just been sewn on here. */
export function patchPoints(cloth: Cloth, row: number, column: number): number {
  const across = lineLength(cloth, row, column, 0, 1);
  const down = lineLength(cloth, row, column, 1, 0);
  // A line of one is not a line, but a patch on its own is still worth a point.
  return Math.max(1, (across > 1 ? across : 0) + (down > 1 ? down : 0));
}

export const inRow = (cloth: Cloth, row: number): number => cloth[row]!.filter(Boolean).length;
export const inColumn = (cloth: Cloth, column: number): number =>
  PLACES.filter((row) => cloth[row]![column]).length;
export const ofMotif = (cloth: Cloth, motif: Motif): number =>
  PLACES.filter((row) => cloth[row]![columnOf(row, motif)]).length;

export function hasFullRow({ cloth }: Pick<PlayerState, "cloth">): boolean {
  return PLACES.some((row) => inRow(cloth, row) === SIZE);
}

/** What is complete at the end of the game, and what that is worth. */
export function clothBonus(cloth: Cloth): Pick<PlayerResult, "rows" | "columns" | "motifs" | "bonus"> {
  const rows = PLACES.filter((row) => inRow(cloth, row) === SIZE).length;
  const columns = PLACES.filter((column) => inColumn(cloth, column) === SIZE).length;
  const motifs = MOTIFS.filter((motif) => ofMotif(cloth, motif) === SIZE).length;
  return { rows, columns, motifs, bonus: rows * ROW_BONUS + columns * COLUMN_BONUS + motifs * MOTIF_BONUS };
}

/** With equal points, the most complete rows win. Players who are still equal share their rank. */
export function scoreGame(players: PlayerState[]): PlayerResult[] {
  const results = players.map(({ points, cloth }, player): PlayerResult => {
    const complete = clothBonus(cloth);
    return { player, rank: 0, clothPoints: points, ...complete, total: points + complete.bonus };
  });
  results.sort((a, b) => b.total - a.total || b.rows - a.rows || a.player - b.player);
  results.forEach((result, i) => {
    const above = results[i - 1];
    const equal = above && above.total === result.total && above.rows === result.rows;
    result.rank = equal ? above.rank : i + 1;
  });
  return results;
}
