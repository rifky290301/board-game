import { MOTIFS, type Motif, type PlayerState, type Rack } from "../types";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
/** Rows and columns of the cloth, and the number of racks. */
export const SIZE = MOTIFS.length;
export const PATCHES_PER_MOTIF = 20;
export const PATCHES_PER_TRAY = 4;
/** What each scrap costs. Scraps that come after these cost nothing. */
export const SCRAP_COSTS = [1, 1, 2, 2, 2, 3, 3] as const;
export const ROW_BONUS = 2;
export const COLUMN_BONUS = 7;
export const MOTIF_BONUS = 10;

export function trayCount(playerCount: number): number {
  return 2 * playerCount + 1;
}

/** How many patches go on a rack. One of them is sewn on when it is full. */
export function rackSize(rack: number): number {
  return rack + 1;
}

/**
 * The motif that belongs in this place. Every row starts two motifs further than the one
 * above it, so that the same motif never touches itself, not even at the corners.
 */
export function motifAt(row: number, column: number): Motif {
  return MOTIFS[(column + 2 * row) % SIZE]!;
}

export function columnOf(row: number, motif: Motif): number {
  return (MOTIFS.indexOf(motif) + 3 * row) % SIZE;
}

export function createPatches(): Motif[] {
  return MOTIFS.flatMap((motif) => Array<Motif>(PATCHES_PER_MOTIF).fill(motif));
}

export function createPlayer(): PlayerState {
  return {
    points: 0,
    racks: Array.from({ length: SIZE }, (): Rack => ({ motif: null, count: 0 })),
    cloth: Array.from({ length: SIZE }, () => Array<Motif | null>(SIZE).fill(null)),
    scraps: [],
  };
}

export function scrapCost(count: number): number {
  return SCRAP_COSTS.slice(0, count).reduce((sum, cost) => sum + cost, 0);
}
