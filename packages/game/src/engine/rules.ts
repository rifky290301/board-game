import type { GameMap, Route } from "../maps";
import {
  COLORS,
  type Card,
  type Color,
  type Hand,
  type Payment,
  type Rng,
  type TunnelAttempt,
} from "../types";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const TRAINS_PER_PLAYER = 45;
export const STARTING_CARDS = 4;
export const MARKET_SIZE = 5;
export const MAX_MARKET_LOCOS = 2;
export const CARDS_PER_COLOR = 12;
export const LOCO_CARDS = 14;
export const TICKETS_PER_DRAW = 3;
export const MIN_KEEP_SETUP = 2;
export const MIN_KEEP_DRAW = 1;
/** The last round starts when a player ends a turn with this many trains or fewer. */
export const END_TRAINS = 2;
export const LONGEST_PATH_BONUS = 10;
/** With this many players or fewer, only one half of a double route may be used. */
export const SINGLE_LANE_PLAYERS = 3;
/** Cards turned over when someone tries a tunnel. */
export const TUNNEL_CARDS = 3;
export const STATIONS_PER_PLAYER = 3;
/** For every station that is still unbuilt at the end. */
export const STATION_POINTS = 4;

const ROUTE_POINTS = [0, 1, 2, 4, 7, 10, 15];

export function routePoints(length: number): number {
  const points = ROUTE_POINTS[length];
  if (points === undefined) throw new Error(`No score for a route of length ${length}`);
  return points;
}

export function emptyHand(): Hand {
  return { red: 0, orange: 0, yellow: 0, green: 0, blue: 0, purple: 0, black: 0, white: 0, loco: 0 };
}

export function handSize(hand: Hand): number {
  return Object.values(hand).reduce((sum, n) => sum + n, 0);
}

export function createDeck(): Card[] {
  return [
    ...COLORS.flatMap((color) => Array<Card>(CARDS_PER_COLOR).fill(color)),
    ...Array<Card>(LOCO_CARDS).fill("loco"),
  ];
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Whether `player` may still build on this route, ignoring cards and trains. */
export function isRouteOpen(
  map: GameMap,
  owners: Record<string, number>,
  playerCount: number,
  player: number,
  route: Route,
): boolean {
  if (owners[route.id] !== undefined) return false;
  if (!route.twin) return true;
  const twinOwner = owners[route.twin];
  if (twinOwner === undefined) return true;
  return playerCount > SINGLE_LANE_PLAYERS && twinOwner !== player;
}

/** Every legal way to pay for a route with this hand, fewest locomotives first. */
export function paymentOptions(hand: Hand, route: Pick<Route, "length" | "color">): Payment[] {
  const options: Payment[] = [];
  const colors = route.color === "any" ? COLORS : [route.color];
  for (const color of colors) {
    const fewest = Math.max(0, route.length - hand[color]);
    for (let locos = fewest; locos <= Math.min(hand.loco, route.length - 1); locos++) {
      options.push({ color, locos });
    }
  }
  if (hand.loco >= route.length) options.push({ color: null, locos: route.length });
  return options.sort((x, y) => x.locos - y.locos);
}

export function isValidPayment(
  hand: Hand,
  route: Pick<Route, "length" | "color">,
  payment: Payment,
): boolean {
  return paymentOptions(hand, route).some(
    (option) => option.color === payment.color && option.locos === payment.locos,
  );
}

/** The price of the next station, in the form of a route: one card more each time. */
export function stationPrice(stationsLeft: number): Pick<Route, "length" | "color"> {
  return { length: STATIONS_PER_PLAYER - stationsLeft + 1, color: "any" };
}

/** Whether this route is a tunnel in this game. */
export function isTunnel(game: { tunnels: boolean }, route: Pick<Route, "tunnel">): boolean {
  return game.tunnels && route.tunnel;
}

/** Whether a revealed card makes a tunnel paid in this colour one card dearer. */
export function raisesTunnel(card: Card, color: Color | null): boolean {
  return card === "loco" || card === color;
}

/** Every way to pay the surcharge with what is left of this hand, fewest locomotives first. */
export function tunnelOptions(
  hand: Hand,
  route: Pick<Route, "length">,
  { payment, extra }: Pick<TunnelAttempt, "payment" | "extra">,
): Payment[] {
  const { color } = payment;
  const colored = color ? hand[color] - (route.length - payment.locos) : 0;
  const spareLocos = hand.loco - payment.locos;
  const options: Payment[] = [];
  for (let locos = Math.max(0, extra - colored); locos <= Math.min(spareLocos, extra); locos++) {
    options.push({ color: locos === extra ? null : color, locos });
  }
  return options;
}
