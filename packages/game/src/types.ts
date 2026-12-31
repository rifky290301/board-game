export const COLORS = [
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "black",
  "white",
] as const;

export type Color = (typeof COLORS)[number];
export type Card = Color | "loco";
export type RouteColor = Color | "any";
export const CARDS: readonly Card[] = [...COLORS, "loco"];

export type Hand = Record<Card, number>;

/** How a route is paid for: `locos` wildcards, the rest in `color`. */
export interface Payment {
  color: Color | null;
  locos: number;
}

export type Action =
  | { type: "drawMarket"; index: number }
  | { type: "drawDeck" }
  | { type: "claimRoute"; routeId: string; payment: Payment }
  | { type: "drawTickets" }
  | { type: "keepTickets"; ticketIds: string[] }
  /** Only legal when a player can neither draw nor claim anything. */
  | { type: "pass" };

export interface TicketOffer {
  ticketIds: string[];
  minKeep: number;
}

export interface PlayerState {
  trains: number;
  hand: Hand;
  tickets: string[];
  offer: TicketOffer | null;
  routePoints: number;
}

/** Public events only: a card drawn from the deck is logged without its colour. */
export type LogEvent =
  | { type: "drawDeck"; player: number }
  | { type: "drawMarket"; player: number; card: Card }
  | { type: "marketReset" }
  | { type: "claimRoute"; player: number; routeId: string; points: number }
  | { type: "keepTickets"; player: number; count: number }
  | { type: "finalRound"; player: number }
  | { type: "pass"; player: number };

export type LogEntry = LogEvent & { seq: number };

export interface PlayerResult {
  player: number;
  rank: number;
  routePoints: number;
  tickets: { id: string; completed: boolean }[];
  ticketPoints: number;
  longestPath: number;
  longestPathBonus: number;
  total: number;
}

export type Phase = "setup" | "playing" | "finished";

export interface GameState {
  mapId: string;
  phase: Phase;
  players: PlayerState[];
  /** routeId -> player index */
  owners: Record<string, number>;
  deck: Card[];
  discard: Card[];
  market: (Card | null)[];
  ticketDeck: string[];
  current: number;
  /** True after the first of the two cards of a drawing turn. */
  drewCard: boolean;
  /** Turns left, counting the current one, once the end is triggered. */
  finalTurns: number | null;
  turn: number;
  log: LogEntry[];
  /** Ordered by rank once the game is finished. */
  results: PlayerResult[] | null;
}

export interface PlayerPublicView {
  trains: number;
  handCount: number;
  ticketCount: number;
  routePoints: number;
  choosingTickets: boolean;
}

/** What one player is allowed to know. This is all that clients and bots get. */
export interface GameView {
  mapId: string;
  phase: Phase;
  players: PlayerPublicView[];
  owners: Record<string, number>;
  market: (Card | null)[];
  deckCount: number;
  /** Cards that can still be drawn blind, counting the discard pile. */
  drawableCount: number;
  ticketDeckCount: number;
  current: number;
  drewCard: boolean;
  finalTurns: number | null;
  turn: number;
  log: LogEntry[];
  results: PlayerResult[] | null;
  you: {
    index: number;
    hand: Hand;
    tickets: string[];
    offer: TicketOffer | null;
  };
}

export type Rng = () => number;
