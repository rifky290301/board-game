export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 4;
export const WINNING_POINTS = 8;
/** Whoever holds more goods than this when a 7 is rolled loses half of them. */
export const SAFE_GOODS = 8;
export const DEALS_PER_TURN = 3;

export const RESOURCES = ["teak", "brick", "rice", "buffalo", "iron"] as const;
export type Resource = (typeof RESOURCES)[number];
export type Goods = Record<Resource, number>;
/** What a tile yields. Nothing grows on the volcano. */
export type Terrain = Resource | "volcano";

export const PIECES = ["road", "village", "town"] as const;
export type Piece = (typeof PIECES)[number];

export interface Harbour {
  path: number;
  /** What it trades at 2 to 1, or null for everything at 3 to 1. */
  resource: Resource | null;
}

/** What differs per game. The shape of the island is always the same, see `map.ts`. */
export interface Land {
  /** For each tile. */
  terrain: Terrain[];
  /** For each tile the roll that makes it yield, or null for the volcano. */
  numbers: (number | null)[];
  harbours: Harbour[];
}

export interface Building {
  player: number;
  town: boolean;
}

/** Everything that lies on the table, for everyone to see. */
export interface Table {
  land: Land;
  /** For each spot. */
  buildings: (Building | null)[];
  /** For each path the player whose road it is. */
  roads: (number | null)[];
  /** The tile where the wild boars are. */
  boars: number;
}

export interface Deal {
  id: number;
  /** What the current player gives and gets. */
  give: Goods;
  take: Goods;
  /** For each player whether they agree; null as long as they have not answered. */
  answers: (boolean | null)[];
}

export type GameEvent = { seq: number; player: number } & (
  | { type: "settle"; spot: number }
  /** `harvest` is what each player got. */
  | { type: "roll"; dice: [number, number]; harvest: Goods[] }
  | { type: "drop"; goods: Goods }
  /** `resource` is only known to the two players; it is null for the others. */
  | { type: "boars"; tile: number; victim: number | null; resource: Resource | null }
  | { type: "build"; piece: Piece; at: number }
  | { type: "market"; give: Resource; count: number; take: Resource }
  | { type: "deal"; partner: number; give: Goods; take: Goods }
  /** Nobody agreed, or the player changed their mind. */
  | { type: "noDeal"; give: Goods; take: Goods }
);

export interface Result {
  player: number;
  rank: number;
  points: number;
  villages: number;
  towns: number;
  roads: number;
}

export type Phase = "settle" | "roll" | "drop" | "boars" | "trade" | "finished";

interface Shared extends Table {
  phase: Phase;
  /** Counts the turns of all players together, from 0. */
  turn: number;
  current: number;
  /** Who started. */
  first: number;
  dice: [number, number] | null;
  /** For each player how many goods they still have to drop. */
  toDrop: number[];
  deal: Deal | null;
  dealsLeft: number;
  log: GameEvent[];
  results: Result[] | null;
}

export interface GameState extends Shared {
  hands: Goods[];
  nextId: number;
}

export interface GameView extends Shared {
  /** How many goods each player has. */
  handSizes: number[];
  you: { index: number; hand: Goods };
}

export type Action =
  /** A village with its first road, at the start of the game. */
  | { type: "settle"; spot: number; path: number }
  | { type: "roll" }
  | { type: "drop"; goods: Goods }
  | { type: "moveBoars"; tile: number; victim: number | null }
  | { type: "build"; piece: Piece; at: number }
  | { type: "market"; give: Resource; take: Resource }
  | { type: "propose"; give: Goods; take: Goods }
  | { type: "answer"; dealId: number; agree: boolean }
  /** Trade with someone who agreed, or with nobody. */
  | { type: "closeDeal"; dealId: number; partner: number | null }
  | { type: "endTurn" };
