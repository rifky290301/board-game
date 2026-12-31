import { getMap, type GameMap } from "../maps";
import type { Action, Card, GameState, GameView, LogEvent, PlayerState, Rng } from "../types";
import {
  createDeck,
  emptyHand,
  END_TRAINS,
  handSize,
  isRouteOpen,
  isValidPayment,
  MARKET_SIZE,
  MAX_MARKET_LOCOS,
  MAX_PLAYERS,
  MIN_KEEP_DRAW,
  MIN_KEEP_SETUP,
  MIN_PLAYERS,
  paymentOptions,
  routePoints,
  shuffle,
  STARTING_CARDS,
  TICKETS_PER_DRAW,
  TRAINS_PER_PLAYER,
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
  | "mustAct";

export class RuleError extends Error {
  constructor(readonly code: RuleErrorCode) {
    super(code);
    this.name = "RuleError";
  }
}

const LOG_LIMIT = 60;

export function createGame(options: { mapId: string; playerCount: number; rng: Rng }): GameState {
  const { mapId, playerCount, rng } = options;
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
    };
  });

  const state: GameState = {
    mapId,
    phase: "setup",
    players,
    owners: {},
    deck,
    discard: [],
    market: Array<Card | null>(MARKET_SIZE).fill(null),
    ticketDeck,
    current: Math.floor(rng() * playerCount),
    drewCard: false,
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
      const { color, locos } = action.payment;
      if (!isValidPayment(me.hand, route, action.payment)) throw new RuleError("invalidPayment");

      const colored = route.length - locos;
      me.hand.loco -= locos;
      next.discard.push(...Array<Card>(locos).fill("loco"));
      if (color) {
        me.hand[color] -= colored;
        next.discard.push(...Array<Card>(colored).fill(color));
      }
      const points = routePoints(route.length);
      me.trains -= route.length;
      me.routePoints += points;
      next.owners[route.id] = player;
      log(next, { type: "claimRoute", player, routeId: route.id, points });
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
    phase: state.phase,
    players: state.players.map((p) => ({
      trains: p.trains,
      handCount: handSize(p.hand),
      ticketCount: p.tickets.length,
      routePoints: p.routePoints,
      choosingTickets: p.offer !== null,
    })),
    owners: state.owners,
    market: state.market,
    deckCount: state.deck.length,
    drawableCount: state.deck.length + state.discard.length,
    ticketDeckCount: state.ticketDeck.length,
    current: state.current,
    drewCard: state.drewCard,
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
