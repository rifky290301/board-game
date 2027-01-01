/** Batik patterns from five parts of Indonesia: Yogyakarta, Solo, Cirebon, Kalimantan and Papua. */
export const MOTIFS = ["kawung", "parang", "megamendung", "garing", "cenderawasih"] as const;
export type Motif = (typeof MOTIFS)[number];

/** A tray by its number, or the table in the middle, where the rest of every tray ends up. */
export type Source = number | "table";

export interface Action {
  type: "take";
  from: Source;
  /** All patches of this motif come along. */
  motif: Motif;
  /** The rack to hang them on; null puts all of them with your scraps. */
  rack: number | null;
}

/** Holds patches of one motif. The first rack has room for one, the last for five. */
export interface Rack {
  motif: Motif | null;
  count: number;
}

/** What costs points at the end of a round. Whoever holds the canting starts the next one. */
export type Scrap = Motif | "canting";

export interface PlayerState {
  points: number;
  racks: Rack[];
  /** The patches sewn so far, as cloth[row][column]. */
  cloth: (Motif | null)[][];
  scraps: Scrap[];
}

/** Everything that lies open in front of everyone. */
export interface Board {
  trays: Motif[][];
  table: Motif[];
  /** Whether the canting still lies on the table. */
  canting: boolean;
  players: PlayerState[];
}

export interface Sewn {
  row: number;
  column: number;
  motif: Motif;
  points: number;
}

export type LogEvent =
  | { type: "round"; round: number; starter: number }
  | {
      type: "take";
      player: number;
      from: Source;
      motif: Motif;
      count: number;
      rack: number | null;
      /** How many of them did not fit on the rack. */
      scrapped: number;
      canting: boolean;
    }
  /** The end of a round for one player. */
  | { type: "sew"; player: number; sewn: Sewn[]; lost: number; points: number };

export type LogEntry = LogEvent & { seq: number };

export interface PlayerResult {
  player: number;
  rank: number;
  /** Before the bonuses. */
  clothPoints: number;
  /** How many of each are complete. */
  rows: number;
  columns: number;
  motifs: number;
  bonus: number;
  total: number;
}

export type Phase = "playing" | "finished";

interface Table extends Board {
  phase: Phase;
  round: number;
  /** Who started this round. */
  starter: number;
  current: number;
  turn: number;
  log: LogEntry[];
  /** Ordered by rank once the game is finished. */
  results: PlayerResult[] | null;
}

export interface GameState extends Table {
  bag: Motif[];
  /** Used patches, which fill the bag again when it is empty. */
  used: Motif[];
}

/** What one player is allowed to know: everything but the order of the patches in the bag. */
export interface GameView extends Table {
  bagCount: number;
  usedCount: number;
  you: { index: number };
}
