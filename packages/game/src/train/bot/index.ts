import { isConnected, shortestPath } from "../engine/graph";
import {
  handSize,
  isRouteOpen,
  isTunnel,
  paymentOptions,
  routePoints,
  STATION_POINTS,
  stationPrice,
  tunnelOptions,
} from "../engine/rules";
import { borrowRoutes } from "../engine/scoring";
import { getMap, type Route, type Ticket } from "../maps";
import {
  COLORS,
  type Action,
  type Color,
  type GameView,
  type Hand,
  type Payment,
  type Rng,
  type TunnelAttempt,
} from "../types";
import {
  detour,
  openTickets,
  planScore,
  planTickets,
  readBoard,
  usableRoutes,
  type Board,
} from "./plan";

export const BOT_LEVELS = ["easy", "medium", "hard"] as const;
export type BotLevel = (typeof BOT_LEVELS)[number];

interface Skill {
  /** Ticket orders tried when planning a network. */
  orders: number;
  /** Chance of ignoring the plan and playing on a whim. */
  whim: number;
  /** Protects contested routes first, saves colours, blocks and reads the endgame. */
  tactical: boolean;
}

const SKILLS: Record<BotLevel, Skill> = {
  easy: { orders: 1, whim: 0.45, tactical: false },
  medium: { orders: 4, whim: 0.06, tactical: false },
  hard: { orders: 24, whim: 0, tactical: true },
};

interface Claim {
  route: Route;
  payment: Payment;
}

/**
 * Picks a legal action from what a human in the same seat would see.
 * The view holds no hidden information, so bots cannot cheat.
 */
export function chooseBotAction(view: GameView, level: BotLevel, rng: Rng): Action {
  const skill = SKILLS[level];
  const board = readBoard(getMap(view.mapId), view);

  if (view.you.offer) return keepTickets(board, view.you.offer, level, skill, rng);
  if (view.attempt) return payTunnel(board, view.attempt, skill, rng);
  if (view.drewCard) return drawCard(board, neededColors(board, plan(board, skill, rng)), skill, rng);

  // Without a spare card a tunnel fails more often than not. The easy bot tries anyway.
  const patient = level !== "easy" && view.finalTurns === null && view.drawableCount > 0;
  const claims = affordableClaims(board).filter(
    (route) => !patient || tunnelOdds(board, route) > 0.5,
  );
  if (rng() < skill.whim) return playOnAWhim(board, claims, skill, rng);

  const wanted = plan(board, skill, rng);
  const claim = skill.tactical
    ? tacticalClaim(board, claims, wanted)
    : simpleClaim(board, claims, wanted);
  if (level !== "easy") {
    const station = bestStation(board, wanted, skill, rng);
    const rivalling = claim && view.finalTurns !== null ? lastTurnGain(board, claim.route) : 0;
    if (station && station.gain > rivalling) return station.action;
  }
  if (claim) return claimAction(claim);

  if (wanted.length === 0 && wantsMoreTickets(board, skill)) return { type: "drawTickets" };
  return drawCard(board, neededColors(board, wanted), skill, rng);
}

function plan(board: Board, skill: Skill, rng: Rng): Route[] {
  return planTickets(board, openTickets(board), skill.orders, rng).routes;
}

function claimAction({ route, payment }: Claim): Action {
  return { type: "claimRoute", routeId: route.id, payment };
}

function affordableClaims(board: Board): Route[] {
  const { hand } = board.view.you;
  return board.map.routes.filter(
    (route) =>
      board.open.has(route.id) &&
      route.length <= board.trains &&
      paymentOptions(hand, route).length > 0,
  );
}

type Price = Pick<Route, "length" | "color" | "tunnel">;

/** Cards left after this payment that could cover the surcharge of a tunnel. */
function spareCards(hand: Hand, route: Price, { color, locos }: Payment): number {
  return hand.loco - locos + (color ? hand[color] - (route.length - locos) : 0);
}

/** Chance of finishing this route with the cards in hand; 1 unless it is a tunnel. */
function tunnelOdds(board: Board, route: Route): number {
  if (!isTunnel(board.view, route)) return 1;
  const { hand } = board.view.you;
  const spare = Math.max(...paymentOptions(hand, route).map((p) => spareCards(hand, route, p)));
  // 26 of the 110 cards match a colour, and three are turned over.
  return [0.45, 0.86, 0.99][spare] ?? 1;
}

/** Trying again later costs a turn, which is worth more than the extra cards. */
function payTunnel(board: Board, attempt: TunnelAttempt, skill: Skill, rng: Rng): Action {
  const { hand } = board.view.you;
  const route = board.map.route.get(attempt.routeId)!;
  const options = tunnelOptions(hand, route, attempt);
  const wanted = plan(board, skill, rng).filter((r) => r !== route);
  const { color } = attempt.payment;
  const short = color ? reservedColors(board, wanted)[color] > 0 : false;
  // Keep the colour when another planned route needs it, otherwise keep the locomotives.
  const payment = short && hand.loco >= 3 ? options.at(-1) : options[0];
  return payment ? { type: "payTunnel", payment } : { type: "leaveTunnel" };
}

/** What claiming this route adds to the score if the game ends right after. */
function lastTurnGain(board: Board, route: Route): number {
  const usable = [...usableRoutes(board), route];
  const finished = openTickets(board).filter((t) => isConnected(usable, t.a, t.b));
  const gain = routePoints(route.length) + finished.reduce((sum, t) => sum + t.points * 2, 0);
  return gain * tunnelOdds(board, route);
}

/** The station that rescues the most ticket points, when that is worth its price. */
function bestStation(
  board: Board,
  wanted: readonly Route[],
  skill: Skill,
  rng: Rng,
): { action: Action; gain: number } | null {
  const { map, view, me } = board;
  const { stationsLeft } = view.players[me]!;
  const tickets = openTickets(board);
  if (stationsLeft === 0 || tickets.length === 0) return null;
  const price = { ...stationPrice(stationsLeft), tunnel: false };
  if (paymentOptions(view.you.hand, price).length === 0) return null;

  // Look only where the direct way of a ticket runs over the track of a rival.
  const usable = new Set(usableRoutes(board).map((r) => r.id));
  const cities = new Set<string>();
  for (const ticket of tickets) {
    const path = shortestPath(map, ticket.a, ticket.b, (route) => {
      if (usable.has(route.id)) return 0;
      if (board.open.has(route.id)) return route.length;
      return view.owners[route.id] === undefined ? Infinity : 1.5;
    });
    for (const { id, a, b } of path?.routes ?? []) {
      if (usable.has(id) || view.owners[id] === undefined) continue;
      for (const city of [a, b]) if (view.stationOwners[city] === undefined) cities.add(city);
    }
  }
  if (cities.size === 0) return null;

  const lastTurn = view.finalTurns !== null;
  const worth = (at: Board) => {
    // Several cities are compared, so fewer orders each keep the bot quick.
    if (!lastTurn) return planScore(planTickets(at, tickets, Math.min(skill.orders, 6), rng));
    return tickets.reduce(
      (sum, t) => sum + (isConnected(usableRoutes(at), t.a, t.b) ? t.points * 2 : 0),
      0,
    );
  };
  const before = worth(board);
  let best: { city: string; gain: number } | null = null;
  for (const city of cities) {
    const stationOwners = { ...view.stationOwners, [city]: me };
    const loans = borrowRoutes(map, { ...view, stationOwners }, me, view.you.tickets);
    const stations = [...board.stations, city];
    // The turn and the cards count too, but not when there is no later turn to use them.
    const cost = STATION_POINTS + (lastTurn ? 0 : 1 + price.length);
    const gain = worth({ ...board, loans, stations }) - before - cost;
    if (gain > (best?.gain ?? 0)) best = { city, gain };
  }
  if (!best) return null;
  const payment = cheapestPayment(board, price, reservedColors(board, wanted));
  return { action: { type: "buildStation", cityId: best.city, payment }, gain: best.gain };
}

/** Few locomotives first, then the colour that the plan can best spare. */
function cheapestPayment(board: Board, route: Price, reserved: Record<Color, number>): Payment {
  const { hand } = board.view.you;
  const tunnel = isTunnel(board.view, route);
  const strain = (payment: Payment) => {
    const { color, locos } = payment;
    const risk = tunnel && spareCards(hand, route, payment) === 0 ? 2 : 0;
    if (!color) return locos * 3 + risk;
    const left = hand[color] - (route.length - locos);
    return locos * 3 + Math.max(0, reserved[color] - left) * 2 - hand[color] * 0.1 + risk;
  };
  return paymentOptions(hand, route).reduce((best, option) =>
    strain(option) < strain(best) ? option : best,
  );
}

function emptyColors(): Record<Color, number> {
  return Object.fromEntries(COLORS.map((c) => [c, 0])) as Record<Color, number>;
}

/** Cards to collect before claiming: a tunnel is worth one spare. */
function cardsFor(board: Board, route: Route): number {
  return route.length + (isTunnel(board.view, route) ? 1 : 0);
}

/** Cards per colour that the planned coloured routes will use. */
function reservedColors(
  board: Board,
  wanted: readonly Route[],
  except?: Route,
): Record<Color, number> {
  const reserved = emptyColors();
  for (const route of wanted) {
    if (route !== except && route.color !== "any") reserved[route.color] += cardsFor(board, route);
  }
  return reserved;
}

function neededColors(board: Board, wanted: readonly Route[]): Record<Color, number> {
  const { hand } = board.view.you;
  const need = reservedColors(board, wanted);
  for (const color of COLORS) need[color] = Math.max(0, need[color] - hand[color]);

  // Grey routes take any set: build on the largest pile that no other route needs.
  const grey = wanted.filter((r) => r.color === "any");
  if (grey.length > 0) {
    const reserved = reservedColors(board, wanted);
    const spare = [...COLORS].sort((x, y) => hand[y] - reserved[y] - (hand[x] - reserved[x]));
    const longest = Math.max(...grey.map((r) => cardsFor(board, r)));
    const pile = spare[0]!;
    need[pile] += Math.max(0, longest - Math.max(0, hand[pile] - reserved[pile]));
  }

  // Nothing planned: work towards the best open route instead.
  if (wanted.length === 0) {
    const target = board.map.routes
      .filter((r) => board.open.has(r.id) && r.length <= board.trains)
      .map((route) => {
        const color = route.color === "any" ? largestPile(hand) : route.color;
        const missing = Math.max(0, route.length - hand[color]);
        return { color, missing, score: routePoints(route.length) / (missing + 1.5) };
      })
      .sort((x, y) => y.score - x.score)[0];
    if (target) need[target.color] += target.missing;
  }
  return need;
}

function largestPile(hand: Hand): Color {
  return COLORS.reduce((best, color) => (hand[color] > hand[best] ? color : best));
}

function drawCard(board: Board, need: Record<Color, number>, skill: Skill, rng: Rng): Action {
  const { view } = board;
  const { market, drewCard } = view;
  const { hand } = view.you;

  const picks = market.flatMap((card, index) =>
    card && !(card === "loco" && drewCard) ? [{ card, index }] : [],
  );
  const colored = picks.flatMap(({ card, index }) =>
    card !== "loco" && need[card] > 0 ? [{ index, card }] : [],
  );
  if (colored.length > 0) {
    // Hard finishes the set that is closest to complete; others take any useful card.
    const best = skill.tactical
      ? colored.reduce((x, y) => (need[y.card] < need[x.card] ? y : x))
      : colored[Math.floor(rng() * colored.length)]!;
    return { type: "drawMarket", index: best.index };
  }

  // A face-up locomotive costs the whole turn, so take it only when it finishes a set.
  const loco = picks.find(({ card }) => card === "loco");
  if (loco && Object.values(need).some((n) => n === 1) && hand.loco < 4) {
    return { type: "drawMarket", index: loco.index };
  }
  if (view.drawableCount > 0) return { type: "drawDeck" };
  if (picks.length > 0) return { type: "drawMarket", index: picks[0]!.index };
  return lastResort(board);
}

/** No card can be drawn: build anything, then try tickets, then pass. */
function lastResort(board: Board): Action {
  const claims = affordableClaims(board);
  if (claims.length > 0) {
    const route = claims.reduce((x, y) => (y.length > x.length ? y : x));
    return claimAction({
      route,
      payment: cheapestPayment(board, route, emptyColors()),
    });
  }
  return board.view.ticketDeckCount > 0 ? { type: "drawTickets" } : { type: "pass" };
}

function playOnAWhim(board: Board, claims: Route[], skill: Skill, rng: Rng): Action {
  if (claims.length > 0 && rng() < 0.4) {
    const route = claims[Math.floor(rng() * claims.length)]!;
    const options = paymentOptions(board.view.you.hand, route);
    return claimAction({ route, payment: options[0]! });
  }
  return drawCard(board, emptyColors(), skill, rng);
}

/** Builds planned routes, longest first, and any long route once the plan is done. */
function simpleClaim(board: Board, claims: Route[], wanted: Route[]): Claim | null {
  const { hand } = board.view.you;
  const planned = wanted
    .filter((route) => claims.includes(route))
    .sort((x, y) => y.length - x.length)[0];
  if (planned) {
    const payment = cheapestPayment(board, planned, reservedColors(board, wanted, planned));
    return { route: planned, payment };
  }
  const hoarding = handSize(hand) >= 22;
  if (wanted.length > 0 && !hoarding && board.view.finalTurns === null) return null;
  const route = claims.sort((x, y) => y.length - x.length)[0];
  if (!route || (route.length < 3 && board.trains > 8 && !hoarding)) return null;
  return { route, payment: cheapestPayment(board, route, reservedColors(board, wanted)) };
}

function tacticalClaim(board: Board, claims: Route[], wanted: Route[]): Claim | null {
  const { view, trains } = board;
  const { hand } = view.you;
  if (claims.length === 0) return null;

  const pay = (route: Route): Claim => ({
    route,
    payment: cheapestPayment(board, route, reservedColors(board, wanted, route)),
  });
  const best = (routes: Route[], score: (route: Route) => number): Claim | null => {
    const route = routes.reduce<Route | null>(
      (x, y) => (x === null || score(y) > score(x) ? y : x),
      null,
    );
    return route && pay(route);
  };

  // Last turn: take whatever is worth the most right now.
  if (view.finalTurns !== null) {
    return best(claims, (route) => lastTurnGain(board, route));
  }

  const planned = wanted.filter((route) => claims.includes(route));
  const rivalTrains = Math.min(
    ...view.players.filter((_, i) => i !== board.me).map((p) => p.trains),
  );
  const hurry = rivalTrains < 14 || handSize(hand) >= 16;

  if (planned.length > 0) {
    const urgency = (route: Route) =>
      Math.min(detour(board, route), 12) * (1 + rivalInterest(board, route)) +
      routePoints(route.length) * 0.5;
    const claim = best(planned, urgency)!;
    // Holding cards hides intentions, but a contested route must be taken at once.
    if (hurry || handSize(hand) >= 13 || urgency(claim.route) >= 5) return claim;
  }

  const plannedTrains = wanted.reduce((sum, r) => sum + r.length, 0);
  const spareTrains = trains - plannedTrains;
  const spareRoutes = claims.filter((route) => {
    if (planned.includes(route) || route.length > spareTrains) return false;
    return !raidsPlan(board, pay(route), wanted);
  });

  const block = best(
    spareRoutes.filter((route) => route.length <= 3 && cutsOffRival(board, route)),
    (route) => routePoints(route.length) - route.length,
  );
  if (block && spareTrains >= 10) return block;

  // Trains the tickets do not need go into the routes that score most per train.
  if (wanted.length === 0 || spareTrains >= 8) {
    const minLength = wanted.length > 0 ? 5 : trains <= 8 ? 1 : trains <= 16 || hurry ? 3 : 4;
    const filler = best(
      spareRoutes.filter((route) => route.length >= minLength),
      (route) => routePoints(route.length) + (touchesNetwork(board, route) ? 1 : 0),
    );
    if (filler) return filler;
  }
  return planned.length > 0 && handSize(hand) >= 8 ? best(planned, (r) => r.length) : null;
}

/** Whether this payment uses cards that a planned route is waiting for. */
function raidsPlan(board: Board, { route, payment }: Claim, wanted: readonly Route[]): boolean {
  const { hand } = board.view.you;
  if (wanted.length === 0) return false;
  if (payment.locos > 0) return true;
  if (!payment.color) return false;
  const left = hand[payment.color] - (route.length - payment.locos);
  return left < reservedColors(board, wanted)[payment.color];
}

function touchesNetwork(board: Board, route: Route): boolean {
  return board.mine.some((r) => [r.a, r.b].some((end) => end === route.a || end === route.b));
}

/** How many rivals already built up to one end of this route, from 0 to 1 and beyond. */
function rivalInterest(board: Board, route: Route): number {
  const rivals = new Set<number>();
  for (const end of [route.a, route.b]) {
    for (const near of board.map.routesAt.get(end)!) {
      const owner = board.view.owners[near.id];
      if (owner !== undefined && owner !== board.me) rivals.add(owner);
    }
  }
  return rivals.size * 0.5;
}

/**
 * A rival owns track at both ends, the two parts are not linked yet, and going
 * around would cost them dearly. Cheaper blocks waste more of our trains than theirs.
 */
function cutsOffRival(board: Board, route: Route): boolean {
  if (route.twin && board.view.players.length > 3) return false;
  return board.view.players.some((_, rival) => {
    if (rival === board.me) return false;
    const track = board.map.routes.filter((r) => board.view.owners[r.id] === rival);
    const reaches = (city: string) => track.some((r) => r.a === city || r.b === city);
    if (!reaches(route.a) || !reaches(route.b)) return false;
    if (isConnected(track, route.a, route.b)) return false;
    const around = shortestPath(board.map, route.a, route.b, (r) => {
      if (r === route || r.id === route.twin) return Infinity;
      if (track.includes(r)) return 0;
      const { owners, players } = board.view;
      return isRouteOpen(board.map, owners, players.length, rival, r) ? r.length : Infinity;
    });
    return !around || around.cost - route.length >= 6;
  });
}

function wantsMoreTickets(board: Board, skill: Skill): boolean {
  const { view, trains } = board;
  if (view.ticketDeckCount === 0 || view.finalTurns !== null) return false;
  const rivalTrains = Math.min(
    ...view.players.filter((_, i) => i !== board.me).map((p) => p.trains),
  );
  return skill.tactical
    ? trains >= 16 && rivalTrains >= 14 && view.you.tickets.length < 7
    : trains >= 24 && rivalTrains >= 18 && view.you.tickets.length < 4;
}

function subsets<T>(items: readonly T[], minSize: number): T[][] {
  return Array.from({ length: 1 << items.length }, (_, mask) =>
    items.filter((_, i) => mask & (1 << i)),
  ).filter((subset) => subset.length >= minSize);
}

function keepTickets(
  board: Board,
  offer: { ticketIds: string[]; minKeep: number },
  level: BotLevel,
  skill: Skill,
  rng: Rng,
): Action {
  const offered = offer.ticketIds.map((id) => board.map.ticket.get(id)!);
  const keep = (tickets: Ticket[]): Action => ({
    type: "keepTickets",
    ticketIds: tickets.map((t) => t.id),
  });
  if (level === "easy") {
    return keep([...offered].sort((x, y) => x.points - y.points).slice(0, offer.minKeep));
  }

  const held = openTickets(board);
  // Later tickets leave fewer turns, so keep a larger margin of trains.
  const budget = board.view.phase === "setup" ? 38 : board.trains - 4;
  let best: { tickets: Ticket[]; score: number } | null = null;
  for (const tickets of subsets(offered, offer.minKeep)) {
    const { value, trains } = planTickets(board, [...held, ...tickets], skill.orders, rng);
    const score = value - trains * 1.1 - Math.max(0, trains - budget) * 4;
    if (!best || score > best.score) best = { tickets, score };
  }
  return keep(best!.tickets);
}
