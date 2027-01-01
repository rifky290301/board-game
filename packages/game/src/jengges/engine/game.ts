import { GameError } from "../../core/game";
import { shuffle, type Rng } from "../../core/rng";
import {
  CLOSING_FACTOR,
  MAX_PLAYERS,
  MIN_PLAYERS,
  type Action,
  type GameState,
  type GameView,
  type LogEvent,
  type PlayerResult,
  type RoundScore,
} from "../types";
import { createDeck, valueOf, type Card } from "./cards";
import { Arranger } from "./combos";
import { closers, placedCombo, seatIn, showProblem, takeProblem, type MoveErrorCode } from "./moves";

export type RuleErrorCode = "gameFinished" | "notYourTurn" | "roundOver" | "roundNotOver" | MoveErrorCode;

export class RuleError extends GameError<RuleErrorCode> {}

const LOG_LIMIT = 60;

interface Options {
  playerCount: number;
  target: number;
  /** How many cards everyone gets at the start of a round. */
  handSize: number;
  /** How many discards can be taken at once, if there are that many players. */
  take: number;
  rng: Rng;
}

export function createGame({ playerCount, target, handSize, take, rng }: Options): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Unsupported player count: ${playerCount}`);
  }
  const state: GameState = {
    phase: "playing",
    round: 0,
    starter: Math.floor(rng() * playerCount),
    current: 0,
    drawn: false,
    turn: 1,
    target,
    handSize,
    takeLimit: Math.min(take, playerCount),
    pile: [],
    stock: [],
    players: Array.from({ length: playerCount }, () => ({ total: 0, shown: [], closes: 0, hand: [] })),
    ready: [],
    outcome: null,
    history: [],
    log: [],
    results: null,
  };
  startRound(state, null, rng);
  return state;
}

/** Applies one action and returns the new state. Throws RuleError when it is illegal. */
export function applyAction(state: GameState, player: number, action: Action, rng: Rng): GameState {
  if (!state.players[player]) throw new Error(`No player ${player}`);
  const problem = actionProblem(state, player, action);
  if (problem) throw new RuleError(problem);

  const next = structuredClone(state);
  const me = next.players[player]!;
  const remove = (cards: readonly Card[]) => {
    me.hand = me.hand.filter((card) => !cards.includes(card));
  };
  const place = (cards: readonly Card[], onto: number | null) => {
    const combo = placedCombo(me.shown, cards, onto)!;
    me.shown = onto === null ? [...me.shown, combo] : me.shown.with(onto, combo);
    remove(cards);
    return combo;
  };

  switch (action.type) {
    case "draw":
      me.hand.push(next.stock.pop()!);
      next.drawn = true;
      log(next, { type: "draw", player });
      break;
    case "take": {
      const cards = next.pile.splice(-action.count);
      me.hand.push(...cards);
      next.drawn = true;
      log(next, { type: "take", player, cards, combo: place(action.cards, action.onto) });
      break;
    }
    case "show":
      log(next, { type: "show", player, combo: place(action.cards, action.onto) });
      break;
    case "discard":
      remove([action.card]);
      next.pile.push(action.card);
      log(next, { type: "discard", player, card: action.card });
      next.turn++;
      next.drawn = false;
      if (next.stock.length > 0) next.current = (player + 1) % next.players.length;
      else {
        log(next, { type: "empty" });
        endRound(next, null);
      }
      break;
    case "close":
      remove([action.card]);
      me.closes++;
      log(next, { type: "close", player, card: action.card });
      next.turn++;
      endRound(next, { player, card: action.card });
      break;
    case "ready":
      next.ready[player] = true;
      if (next.ready.every(Boolean)) {
        next.turn++;
        startRound(next, loserOf(next), rng);
      }
      break;
  }
  return next;
}

function actionProblem(state: GameState, player: number, action: Action): RuleErrorCode | null {
  if (state.phase === "finished") return "gameFinished";
  if (action.type === "ready") return state.phase === "scoring" ? null : "roundNotOver";
  if (state.phase === "scoring") return "roundOver";
  if (state.current !== player) return "notYourTurn";
  const seat = seatIn(state, player);
  switch (action.type) {
    case "draw":
      return state.drawn ? "alreadyDrawn" : null;
    case "take":
      return state.drawn ? "alreadyDrawn" : takeProblem(seat, action);
    case "show":
      return showProblem(seat, action.cards, action.onto);
    case "discard":
      if (!state.drawn) return "drawFirst";
      return seat.hand.includes(action.card) ? null : "cardNotInHand";
    case "close":
      if (!state.drawn) return "drawFirst";
      if (!seat.hand.includes(action.card)) return "cardNotInHand";
      return closers(seat).includes(action.card) ? null : "cannotClose";
  }
}

function startRound(state: GameState, shuffler: number | null, rng: Rng) {
  const count = state.players.length;
  state.phase = "playing";
  state.round++;
  if (shuffler !== null) state.starter = (shuffler + 1) % count;
  state.current = state.starter;
  state.drawn = false;
  state.stock = shuffle(createDeck(), rng);
  state.pile = [];
  state.outcome = null;
  state.ready = state.players.map(() => false);
  for (const player of state.players) {
    player.shown = [];
    player.hand = state.stock.splice(-state.handSize);
  }
  log(state, { type: "round", round: state.round, starter: state.starter, shuffler });
}

/** Whoever got the fewest points in the last round. */
function loserOf({ history }: GameState): number {
  const points = history.at(-1)!;
  return points.indexOf(Math.min(...points));
}

function endRound(state: GameState, closing: { player: number; card: Card } | null) {
  const scores = state.players.map(({ hand, shown }, player): RoundScore => {
    const arrangement = new Arranger(hand, shown).arrange();
    const bonus = closing?.player === player ? CLOSING_FACTOR * valueOf(closing.card) : 0;
    return { ...arrangement, bonus, points: arrangement.plus - arrangement.minus + bonus };
  });
  state.outcome = { closer: closing?.player ?? null, card: closing?.card ?? null, scores };
  state.history.push(scores.map(({ points }) => points));
  state.players.forEach((each, player) => {
    each.total += scores[player]!.points;
    log(state, { type: "points", player, points: scores[player]!.points, total: each.total });
  });
  if (state.players.some(({ total }) => total >= state.target)) {
    state.phase = "finished";
    state.results = rank(state);
  } else {
    state.phase = "scoring";
  }
}

/** With the same points, whoever closed more rounds is ahead. */
function rank({ players }: GameState): PlayerResult[] {
  const ahead = (a: { total: number; closes: number }, b: typeof a) => b.total - a.total || b.closes - a.closes;
  return players
    .map(({ total, closes }, player) => ({
      player,
      total,
      closes,
      rank: 1 + players.filter((other) => ahead(other, { total, closes }) < 0).length,
    }))
    .sort((a, b) => a.rank - b.rank);
}

function log(state: GameState, event: LogEvent) {
  const seq = (state.log.at(-1)?.seq ?? 0) + 1;
  state.log = [...state.log, { ...event, seq }].slice(-LOG_LIMIT);
}

export function mustAct({ phase, current, ready }: GameState, player: number): boolean {
  if (phase === "scoring") return !ready[player];
  return phase === "playing" && current === player;
}

export function viewFor({ players, stock, ...open }: GameState, player: number): GameView {
  return {
    ...open,
    players: players.map(({ hand, ...rest }) => ({ ...rest, handCount: hand.length })),
    stockCount: stock.length,
    you: { index: player, hand: players[player]!.hand },
  };
}
