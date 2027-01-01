import type { MapId } from "./map";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 4;
export const WINNING_POINTS = 9;
export const DEALS_PER_TURN = 3;

export const RESOURCES = ["teak", "brick", "rice", "buffalo", "iron"] as const;
export type Resource = (typeof RESOURCES)[number];
export type Goods = Record<Resource, number>;
/** What a tile yields. Nothing grows on the volcano. */
export type Terrain = Resource | "volcano";

export const PIECES = ["road", "village", "town"] as const;
export type Piece = (typeof PIECES)[number];

export const CARDS = ["eastWind", "teamwork", "boarTamer", "rains", "nightWatch", "barn"] as const;
export type Card = (typeof CARDS)[number];

/** Each is worth a point, for living at the most harbours or for making the most deals. */
export const BONUSES = ["harbour", "market"] as const;
export type Bonus = (typeof BONUSES)[number];

export interface Harbour {
  path: number;
  /** What it trades at 2 to 1, or null for everything at 3 to 1. */
  resource: Resource | null;
}

/** What differs per game. */
export interface Land {
  /** The shape of the island, see `map.ts`. */
  map: MapId;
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
  /** Who has each bonus. */
  bonuses: Record<Bonus, number | null>;
  /** For each player the cards that work by themselves. */
  placed: Card[][];
  /** Whether the current player trades at the best rate for the rest of the turn. */
  wind: boolean;
  current: number;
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
  | { type: "boars"; tile: number; victim: number | null; resource: Resource | null; guarded: boolean }
  | { type: "build"; piece: Piece; at: number }
  | { type: "market"; give: Resource; count: number; take: Resource }
  | { type: "deal"; partner: number; give: Goods; take: Goods }
  /** Nobody agreed, or the player changed their mind. */
  | { type: "noDeal"; give: Goods; take: Goods }
  | { type: "buyCard"; card: Card }
  /** Only the rain has a tile and a harvest. */
  | { type: "playCard"; card: Card; tile: number | null; harvest: Goods[] | null }
  /** `from` had it before. */
  | { type: "bonus"; bonus: Bonus; from: number | null }
);

export interface Result {
  player: number;
  rank: number;
  points: number;
  villages: number;
  towns: number;
  roads: number;
  bonuses: Bonus[];
}

export type Phase = "settle" | "roll" | "drop" | "boars" | "trade" | "finished";

interface Shared extends Table {
  phase: Phase;
  /** Counts the turns of all players together, from 0. */
  turn: number;
  /** Who started. */
  first: number;
  dice: [number, number] | null;
  /** For each player how many goods they still have to drop. */
  toDrop: number[];
  deal: Deal | null;
  dealsLeft: number;
  /** For each player the turns in which an offer of theirs was accepted. */
  dealsMade: number[];
  /** Whether that already happened in this turn. */
  dealCounted: boolean;
  /** What is for sale at the village hall. */
  openCards: Card[];
  /** For each player the cards that they can still play. */
  cards: Card[][];
  /** Only one per turn. */
  cardPlayed: boolean;
  /** Whether the neighbours help with the next building of this turn. */
  helping: boolean;
  log: GameEvent[];
  results: Result[] | null;
}

export interface GameState extends Shared {
  hands: Goods[];
  /** The cards that come next, and those that were used. */
  deck: Card[];
  discard: Card[];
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
  /** `help` is what the neighbours pay for, when they help. */
  | { type: "build"; piece: Piece; at: number; help?: Goods }
  | { type: "buyCard"; card: Card }
  /** The rain needs a tile. */
  | { type: "playCard"; card: Card; tile: number | null }
  | { type: "market"; give: Resource; take: Resource }
  | { type: "propose"; give: Goods; take: Goods }
  | { type: "answer"; dealId: number; agree: boolean }
  /** Trade with someone who agreed, or with nobody. */
  | { type: "closeDeal"; dealId: number; partner: number | null }
  | { type: "endTurn" };
