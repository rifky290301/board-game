import type { MapId } from "./maps";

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
  /** Pays the surcharge of the tunnel that was just tried. */
  | { type: "payTunnel"; payment: Payment }
  /** Takes the cards back instead, which ends the turn. */
  | { type: "leaveTunnel" }
  | { type: "buildStation"; cityId: string; payment: Payment }
  | { type: "drawTickets" }
  | { type: "keepTickets"; ticketIds: string[] }
  /** Only legal when a player can neither draw nor claim anything. */
  | { type: "pass" };

export interface TicketOffer {
  ticketIds: string[];
  minKeep: number;
}

/** A tunnel that costs more than its length, waiting for the player to decide. */
export interface TunnelAttempt {
  routeId: string;
  /** What the player offered for the length itself; still in their hand. */
  payment: Payment;
  revealed: Card[];
  /** Cards to pay on top. */
  extra: number;
}

export interface PlayerState {
  trains: number;
  hand: Hand;
  tickets: string[];
  offer: TicketOffer | null;
  routePoints: number;
  /** Always 0 in games without the station rule. */
  stationsLeft: number;
}

/** Public events only: a card drawn from the deck is logged without its colour. */
export type LogEvent =
  | { type: "drawDeck"; player: number }
  | { type: "drawMarket"; player: number; card: Card }
  | { type: "marketReset" }
  | { type: "claimRoute"; player: number; routeId: string; points: number }
  | {
      type: "tunnel";
      player: number;
      routeId: string;
      /** The colour that was offered; null when only locomotives were. */
      color: Color | null;
      revealed: Card[];
      extra: number;
    }
  | { type: "tunnelFailed"; player: number; routeId: string }
  | { type: "buildStation"; player: number; cityId: string }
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
  /** For stations that were never built. */
  stationPoints: number;
  /** The rival routes that this player's stations were used for. */
  borrowed: { cityId: string; routeId: string }[];
  longestPath: number;
  longestPathBonus: number;
  total: number;
}

export type Phase = "setup" | "playing" | "finished";

export interface GameState {
  mapId: MapId;
  /** Whether the tunnel rule is in play. */
  tunnels: boolean;
  /** Whether the station rule is in play. */
  stations: boolean;
  phase: Phase;
  players: PlayerState[];
  /** routeId -> player index */
  owners: Record<string, number>;
  /** cityId -> player index */
  stationOwners: Record<string, number>;
  deck: Card[];
  discard: Card[];
  market: (Card | null)[];
  ticketDeck: string[];
  current: number;
  /** True after the first of the two cards of a drawing turn. */
  drewCard: boolean;
  attempt: TunnelAttempt | null;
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
  stationsLeft: number;
  choosingTickets: boolean;
}

/** What one player is allowed to know. This is all that clients and bots get. */
export interface GameView {
  mapId: MapId;
  /** Whether the tunnel rule is in play. */
  tunnels: boolean;
  /** Whether the station rule is in play. */
  stations: boolean;
  phase: Phase;
  players: PlayerPublicView[];
  owners: Record<string, number>;
  stationOwners: Record<string, number>;
  market: (Card | null)[];
  deckCount: number;
  /** Cards that can still be drawn blind, counting the discard pile. */
  drawableCount: number;
  ticketDeckCount: number;
  current: number;
  drewCard: boolean;
  attempt: TunnelAttempt | null;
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
