import { GameError } from "../../core/game";
import { shuffle, type Rng } from "../../core/rng";
import { getMap, type GameMap, type MapId, type Route } from "../maps";
import type {
  Action,
  Card,
  GameState,
  GameView,
  LogEvent,
  Payment,
  PlayerState,
} from "../types";
import {
  createDeck,
  emptyHand,
  END_TRAINS,
  handSize,
  isRouteOpen,
  isTunnel,
  isValidPayment,
  MARKET_SIZE,
  MAX_MARKET_LOCOS,
  MAX_PLAYERS,
  MIN_KEEP_DRAW,
  MIN_KEEP_SETUP,
  MIN_PLAYERS,
  paymentOptions,
  raisesTunnel,
  routePoints,
  STARTING_CARDS,
  stationPrice,
  STATIONS_PER_PLAYER,
  TICKETS_PER_DRAW,
  TRAINS_PER_PLAYER,
  TUNNEL_CARDS,
  tunnelOptions,
} from "./rules";
import { scoreGame } from "./scoring";

export type RuleErrorCode =
  | "notYourTurn"
  | "gameFinished"
  | "chooseTicketsFirst"
  | "noTicketOffer"
  | "invalidTickets"
  | "finishDrawing"
  | "noCard"
  | "locoAsSecondCard"
  | "deckEmpty"
  | "ticketDeckEmpty"
  | "routeTaken"
  | "notEnoughTrains"
  | "invalidPayment"
  | "decideTunnel"
  | "noTunnel"
  | "noStations"
  | "stationTaken"
  | "mustAct";

export class RuleError extends GameError<RuleErrorCode> {}

const LOG_LIMIT = 60;

export function createGame(options: {
  mapId: MapId;
  playerCount: number;
  tunnels?: boolean;
  stations?: boolean;
  rng: Rng;
}): GameState {
  const { mapId, playerCount, tunnels = false, stations = false, rng } = options;
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Unsupported player count: ${playerCount}`);
  }
  const map = getMap(mapId);
  const ticketDeck = shuffle(map.tickets.map((t) => t.id), rng);
  const deck = shuffle(createDeck(), rng);

  const players = Array.from({ length: playerCount }, (): PlayerState => {
    const hand = emptyHand();
    for (const card of deck.splice(0, STARTING_CARDS)) hand[card]++;
    return {
      trains: TRAINS_PER_PLAYER,
      hand,
      tickets: [],
      offer: { ticketIds: ticketDeck.splice(0, TICKETS_PER_DRAW), minKeep: MIN_KEEP_SETUP },
      routePoints: 0,
      stationsLeft: stations ? STATIONS_PER_PLAYER : 0,
    };
  });

  const state: GameState = {
    mapId,
    tunnels,
    stations,
    phase: "setup",
    players,
    owners: {},
    stationOwners: {},
    deck,
    discard: [],
    market: Array<Card | null>(MARKET_SIZE).fill(null),
    ticketDeck,
    current: Math.floor(rng() * playerCount),
    drewCard: false,
    attempt: null,
    finalTurns: null,
    turn: 1,
    log: [],
    results: null,
  };
  refillMarket(state, rng);
  return state;
}

/** Applies one action and returns the new state. Throws RuleError when it is illegal. */
export function applyAction(state: GameState, player: number, action: Action, rng: Rng): GameState {
  const next = structuredClone(state);
  const map = getMap(next.mapId);
  const me = next.players[player];
  if (!me) throw new Error(`No player ${player}`);
  if (next.phase === "finished") throw new RuleError("gameFinished");

  if (action.type === "keepTickets") {
    keepTickets(next, player, action.ticketIds, map, rng);
    return next;
  }
  if (next.phase === "setup") throw new RuleError("chooseTicketsFirst");
  if (next.current !== player) throw new RuleError("notYourTurn");
  if (me.offer) throw new RuleError("chooseTicketsFirst");
  if (next.attempt && action.type !== "payTunnel" && action.type !== "leaveTunnel") {
    throw new RuleError("decideTunnel");
  }

  switch (action.type) {
    case "drawMarket": {
      const card = next.market[action.index];
      if (!card) throw new RuleError("noCard");
      if (card === "loco" && next.drewCard) throw new RuleError("locoAsSecondCard");
      me.hand[card]++;
      next.market[action.index] = null;
      log(next, { type: "drawMarket", player, card });
      refillMarket(next, rng);
      afterDraw(next, player, card === "loco", map, rng);
      break;
    }
    case "drawDeck": {
      const card = drawCard(next, rng);
      if (!card) throw new RuleError("deckEmpty");
      me.hand[card]++;
      log(next, { type: "drawDeck", player });
      afterDraw(next, player, false, map, rng);
      break;
    }
    case "claimRoute": {
      if (next.drewCard) throw new RuleError("finishDrawing");
      const route = map.route.get(action.routeId);
      if (!route || !isRouteOpen(map, next.owners, next.players.length, player, route)) {
        throw new RuleError("routeTaken");
      }
      if (me.trains < route.length) throw new RuleError("notEnoughTrains");
      const { payment } = action;
      if (!isValidPayment(me.hand, route, payment)) throw new RuleError("invalidPayment");

      if (isTunnel(next, route)) {
        const revealed = revealCards(next, rng);
        const { color } = payment;
        const extra = revealed.filter((card) => raisesTunnel(card, color)).length;
        if (revealed.length > 0) {
          log(next, { type: "tunnel", player, routeId: route.id, color, revealed, extra });
        }
        if (extra > 0) {
          const attempt = { routeId: route.id, payment, revealed, extra };
          // Without the cards for it there is nothing to decide.
          if (tunnelOptions(me.hand, route, attempt).length > 0) next.attempt = attempt;
          else failTunnel(next, player, route, map, rng);
          break;
        }
      }
      payCards(next, player, payment, route.length);
      buildRoute(next, player, route, map, rng);
      break;
    }
    case "payTunnel": {
      const { attempt } = next;
      if (!attempt) throw new RuleError("noTunnel");
      const route = map.route.get(attempt.routeId)!;
      const { color, locos } = action.payment;
      const valid = tunnelOptions(me.hand, route, attempt).some(
        (option) => option.color === color && option.locos === locos,
      );
      if (!valid) throw new RuleError("invalidPayment");
      payCards(next, player, attempt.payment, route.length);
      payCards(next, player, action.payment, attempt.extra);
      buildRoute(next, player, route, map, rng);
      break;
    }
    case "leaveTunnel": {
      if (!next.attempt) throw new RuleError("noTunnel");
      failTunnel(next, player, map.route.get(next.attempt.routeId)!, map, rng);
      break;
    }
    case "buildStation": {
      const { cityId, payment } = action;
      if (next.drewCard) throw new RuleError("finishDrawing");
      if (me.stationsLeft === 0) throw new RuleError("noStations");
      if (!map.city.has(cityId) || next.stationOwners[cityId] !== undefined) {
        throw new RuleError("stationTaken");
      }
      const price = stationPrice(me.stationsLeft);
      if (!isValidPayment(me.hand, price, payment)) throw new RuleError("invalidPayment");
      payCards(next, player, payment, price.length);
      me.stationsLeft--;
      next.stationOwners[cityId] = player;
      log(next, { type: "buildStation", player, cityId });
      refillMarket(next, rng);
      endTurn(next, player, map);
      break;
    }
    case "drawTickets": {
      if (next.drewCard) throw new RuleError("finishDrawing");
      if (next.ticketDeck.length === 0) throw new RuleError("ticketDeckEmpty");
      me.offer = {
        ticketIds: next.ticketDeck.splice(0, TICKETS_PER_DRAW),
        minKeep: MIN_KEEP_DRAW,
      };
      break;
    }
    case "pass": {
      if (hasMove(next, player, map)) throw new RuleError("mustAct");
      log(next, { type: "pass", player });
      endTurn(next, player, map);
      break;
    }
  }
  return next;
}

function keepTickets(state: GameState, player: number, ids: string[], map: GameMap, rng: Rng) {
  const me = state.players[player]!;
  const offer = me.offer;
  if (!offer) throw new RuleError("noTicketOffer");
  const kept = new Set(ids);
  if (
    kept.size !== ids.length ||
    kept.size < offer.minKeep ||
    ids.some((id) => !offer.ticketIds.includes(id))
  ) {
    throw new RuleError("invalidTickets");
  }
  me.tickets.push(...ids);
  me.offer = null;
  // Returned tickets go to the bottom, in random order so their position says nothing.
  state.ticketDeck.push(...shuffle(offer.ticketIds.filter((id) => !kept.has(id)), rng));
  log(state, { type: "keepTickets", player, count: kept.size });

  if (state.phase === "setup") {
    if (state.players.every((p) => !p.offer)) state.phase = "playing";
    return;
  }
  endTurn(state, player, map);
}

/** Moves `count` cards, `locos` of them locomotives, from a hand to the discard pile. */
function payCards(state: GameState, player: number, { color, locos }: Payment, count: number) {
  const { hand } = state.players[player]!;
  hand.loco -= locos;
  state.discard.push(...Array<Card>(locos).fill("loco"));
  if (color) {
    hand[color] -= count - locos;
    state.discard.push(...Array<Card>(count - locos).fill(color));
  }
}

function buildRoute(state: GameState, player: number, route: Route, map: GameMap, rng: Rng) {
  const me = state.players[player]!;
  const points = routePoints(route.length);
  me.trains -= route.length;
  me.routePoints += points;
  state.owners[route.id] = player;
  log(state, { type: "claimRoute", player, routeId: route.id, points });
  refillMarket(state, rng);
  endTurn(state, player, map);
}

/** The offered cards never left the hand, so only the turn is lost. */
function failTunnel(state: GameState, player: number, route: Route, map: GameMap, rng: Rng) {
  log(state, { type: "tunnelFailed", player, routeId: route.id });
  refillMarket(state, rng);
  endTurn(state, player, map);
}

/** Turns over the top cards for a tunnel; fewer when hardly any cards are left. */
function revealCards(state: GameState, rng: Rng): Card[] {
  const revealed: Card[] = [];
  for (let i = 0; i < TUNNEL_CARDS; i++) {
    const card = drawCard(state, rng);
    if (card) revealed.push(card);
  }
  state.discard.push(...revealed);
  return revealed;
}

function log(state: GameState, event: LogEvent) {
  const seq = (state.log.at(-1)?.seq ?? 0) + 1;
  state.log.push({ ...event, seq });
  if (state.log.length > LOG_LIMIT) state.log.splice(0, state.log.length - LOG_LIMIT);
}

function drawCard(state: GameState, rng: Rng): Card | null {
  if (state.deck.length === 0) {
    state.deck = shuffle(state.discard, rng);
    state.discard = [];
  }
  return state.deck.pop() ?? null;
}

function refillMarket(state: GameState, rng: Rng) {
  const fill = () => {
    for (let i = 0; i < MARKET_SIZE; i++) state.market[i] ??= drawCard(state, rng);
  };
  const tooManyLocos = () =>
    state.market.filter((card) => card === "loco").length > MAX_MARKET_LOCOS;

  fill();
  while (tooManyLocos()) {
    // Late in the game nearly all colours can be in hands. Without enough of them
    // left to make a legal market, redrawing would never end.
    const pool = [...state.deck, ...state.discard, ...state.market];
    const colored = pool.filter((card) => card && card !== "loco").length;
    if (colored < MARKET_SIZE - MAX_MARKET_LOCOS) return;
    state.discard.push(...state.market.filter((card) => card !== null));
    state.market.fill(null);
    log(state, { type: "marketReset" });
    fill();
  }
}

function afterDraw(
  state: GameState,
  player: number,
  tookFaceUpLoco: boolean,
  map: GameMap,
  rng: Rng,
) {
  if (state.drewCard || tookFaceUpLoco || !canDrawSecondCard(state)) {
    refillMarket(state, rng);
    endTurn(state, player, map);
  } else {
    state.drewCard = true;
  }
}

function canDrawSecondCard(state: GameState): boolean {
  return (
    state.deck.length + state.discard.length > 0 ||
    state.market.some((card) => card && card !== "loco")
  );
}

/** A station is left out on purpose: nobody should have to give one up just to end a turn. */
function hasMove(state: GameState, player: number, map: GameMap): boolean {
  const me = state.players[player]!;
  return (
    state.deck.length + state.discard.length > 0 ||
    state.market.some((card) => card) ||
    state.ticketDeck.length > 0 ||
    map.routes.some(
      (route) =>
        route.length <= me.trains &&
        isRouteOpen(map, state.owners, state.players.length, player, route) &&
        paymentOptions(me.hand, route).length > 0,
    )
  );
}

function endTurn(state: GameState, player: number, map: GameMap) {
  state.drewCard = false;
  state.attempt = null;
  if (state.finalTurns !== null) {
    state.finalTurns--;
    if (state.finalTurns === 0) {
      state.phase = "finished";
      state.results = scoreGame(map, state);
      return;
    }
  } else if (state.players[player]!.trains <= END_TRAINS) {
    state.finalTurns = state.players.length;
    log(state, { type: "finalRound", player });
  }
  state.current = (state.current + 1) % state.players.length;
  state.turn++;
}

export function viewFor(state: GameState, player: number): GameView {
  const me = state.players[player]!;
  return {
    mapId: state.mapId,
    tunnels: state.tunnels,
    stations: state.stations,
    phase: state.phase,
    players: state.players.map((p) => ({
      trains: p.trains,
      handCount: handSize(p.hand),
      ticketCount: p.tickets.length,
      routePoints: p.routePoints,
      stationsLeft: p.stationsLeft,
      choosingTickets: p.offer !== null,
    })),
    owners: state.owners,
    stationOwners: state.stationOwners,
    market: state.market,
    deckCount: state.deck.length,
    drawableCount: state.deck.length + state.discard.length,
    ticketDeckCount: state.ticketDeck.length,
    current: state.current,
    drewCard: state.drewCard,
    attempt: state.attempt,
    finalTurns: state.finalTurns,
    turn: state.turn,
    log: state.log,
    results: state.results,
    you: { index: player, hand: me.hand, tickets: me.tickets, offer: me.offer },
  };
}

/** Whether the game is waiting for this player to do something. */
export function mustAct(state: GameState, player: number): boolean {
  if (state.phase === "finished") return false;
  if (state.phase === "setup") return state.players[player]!.offer !== null;
  return state.current === player;
}
