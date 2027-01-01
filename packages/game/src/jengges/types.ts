import type { Card } from "./engine/cards";
import type { Combo } from "./engine/combos";

export type { RuleErrorCode } from "./engine/game";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
/** How many cards everyone gets at the start of a round. */
export const HAND_SIZES = [4, 5, 6, 7, 8, 9, 10] as const;
export const DEFAULT_HAND_SIZE = 7;
/** Points that end the game. */
export const TARGETS = [250, 500, 1000] as const;
/** How many of the top discards can be taken at once. Never more than there are players. */
export const TAKE_LIMITS = [1, 2, 3, 4] as const;
/** The closing card gives its value this many times. */
export const CLOSING_FACTOR = 10;

export type Target = (typeof TARGETS)[number];
export type HandSize = (typeof HAND_SIZES)[number];
export type TakeLimit = (typeof TAKE_LIMITS)[number];

export type Action =
  /** The top card of the closed pile. */
  | { type: "draw" }
  /**
   * The top `count` discards. `cards` go on the table at once, and the deepest card that was
   * taken is one of them; the others go to the hand.
   */
  | { type: "take"; count: number; cards: Card[]; onto: Onto }
  /** Puts cards from the hand on the table, which nobody has to do. */
  | { type: "show"; cards: Card[]; onto: Onto }
  | { type: "discard"; card: Card }
  /** Nutup: the last card that is not in a combination ends the round. */
  | { type: "close"; card: Card }
  /** Seen the points of this round. */
  | { type: "ready" };

/** One of your own combinations on the table to add the cards to, or null for a new one. */
export type Onto = number | null;

export interface OpenPlayer {
  /** Points of the rounds before this one. */
  total: number;
  /** Combinations on the table. */
  shown: Combo[];
  /** How many rounds this player has closed. */
  closes: number;
}

export interface PlayerState extends OpenPlayer {
  hand: Card[];
}

/** What a round brought to one player. */
export interface RoundScore {
  /** Everything that forms a combination, shown or not. */
  combos: Combo[];
  left: Card[];
  plus: number;
  minus: number;
  /** For the closing card. */
  bonus: number;
  points: number;
}

export interface RoundOutcome {
  /** null when the closed pile ran out first. */
  closer: number | null;
  card: Card | null;
  scores: RoundScore[];
}

export type LogEvent =
  /** The loser of the last round shuffles, and the player after them starts. */
  | { type: "round"; round: number; starter: number; shuffler: number | null }
  | { type: "draw"; player: number }
  | { type: "take"; player: number; cards: Card[]; combo: Combo }
  | { type: "show"; player: number; combo: Combo }
  | { type: "discard"; player: number; card: Card }
  | { type: "close"; player: number; card: Card }
  /** The closed pile is empty. */
  | { type: "empty" }
  | { type: "points"; player: number; points: number; total: number };

export type LogEntry = LogEvent & { seq: number };

export interface PlayerResult {
  player: number;
  rank: number;
  total: number;
  closes: number;
}

/** "scoring": everyone looks at the points, until all are ready for the next round. */
export type Phase = "playing" | "scoring" | "finished";

/** What lies open in front of everyone. */
interface Table {
  phase: Phase;
  round: number;
  starter: number;
  current: number;
  /** Whether the current player has taken a card in this turn. */
  drawn: boolean;
  turn: number;
  target: number;
  handSize: number;
  takeLimit: number;
  /** The last one lies on top. */
  pile: Card[];
  /** Who has seen the points of this round. */
  ready: boolean[];
  /** The round that has just ended, until the next one starts. */
  outcome: RoundOutcome | null;
  /** The points of every round, as history[round][player]. */
  history: number[][];
  log: LogEntry[];
  /** Ordered by rank once the game is finished. */
  results: PlayerResult[] | null;
}

export interface GameState extends Table {
  players: PlayerState[];
  /** The closed pile. */
  stock: Card[];
}

export interface PlayerView extends OpenPlayer {
  handCount: number;
}

/** What one player is allowed to know: not the cards in the hands of the others. */
export interface GameView extends Table {
  players: PlayerView[];
  stockCount: number;
  you: { index: number; hand: Card[] };
}
