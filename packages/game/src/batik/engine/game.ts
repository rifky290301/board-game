import { GameError } from "../../core/game";
import { shuffle, type Rng } from "../../core/rng";
import type { Action, GameState, GameView, LogEvent, Motif } from "../types";
import { isRoundOver, moveProblem, sew, take, type MoveErrorCode } from "./board";
import { createPatches, createPlayer, MAX_PLAYERS, MIN_PLAYERS, PATCHES_PER_TRAY, trayCount } from "./rules";
import { hasFullRow, scoreGame } from "./scoring";

export type RuleErrorCode = "gameFinished" | "notYourTurn" | MoveErrorCode;

export class RuleError extends GameError<RuleErrorCode> {}

const LOG_LIMIT = 60;

export function createGame({ playerCount, rng }: { playerCount: number; rng: Rng }): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Unsupported player count: ${playerCount}`);
  }
  const starter = Math.floor(rng() * playerCount);
  const state: GameState = {
    phase: "playing",
    round: 0,
    trays: [],
    table: [],
    canting: true,
    players: Array.from({ length: playerCount }, createPlayer),
    starter,
    current: starter,
    turn: 1,
    bag: shuffle(createPatches(), rng),
    used: [],
    log: [],
    results: null,
  };
  startRound(state, rng);
  return state;
}

/** Applies one action and returns the new state. Throws RuleError when it is illegal. */
export function applyAction(state: GameState, player: number, action: Action, rng: Rng): GameState {
  if (!state.players[player]) throw new Error(`No player ${player}`);
  if (state.phase === "finished") throw new RuleError("gameFinished");
  if (state.current !== player) throw new RuleError("notYourTurn");
  const problem = moveProblem(state, player, action);
  if (problem) throw new RuleError(problem);

  const next = structuredClone(state);
  const { from, motif, rack } = action;
  const { used, ...taken } = take(next, player, action);
  next.used.push(...used);
  log(next, { type: "take", player, from, motif, rack, ...taken });
  next.turn++;
  if (isRoundOver(next)) endRound(next, rng);
  else next.current = (player + 1) % next.players.length;
  return next;
}

function startRound(state: GameState, rng: Rng) {
  state.round++;
  state.canting = true;
  state.current = state.starter;
  state.trays = Array.from({ length: trayCount(state.players.length) }, () => fillTray(state, rng));
  log(state, { type: "round", round: state.round, starter: state.starter });
}

/** Stays short or empty when all other patches are in use, which hardly ever happens. */
function fillTray(state: GameState, rng: Rng): Motif[] {
  const tray: Motif[] = [];
  while (tray.length < PATCHES_PER_TRAY) {
    if (state.bag.length === 0) {
      state.bag = shuffle(state.used, rng);
      state.used = [];
    }
    const patch = state.bag.pop();
    if (!patch) break;
    tray.push(patch);
  }
  return tray;
}

function endRound(state: GameState, rng: Rng) {
  const holder = state.players.findIndex(({ scraps }) => scraps.includes("canting"));
  // Nobody takes it in the rare round in which no tray leaves anything on the table.
  if (holder >= 0) state.starter = holder;
  state.players.forEach((each, player) => {
    const { used, ...sewing } = sew(each);
    state.used.push(...used);
    log(state, { type: "sew", player, ...sewing, points: each.points });
  });

  const outOfPatches = state.bag.length + state.used.length === 0;
  if (!state.players.some(hasFullRow) && !outOfPatches) return startRound(state, rng);
  state.phase = "finished";
  state.results = scoreGame(state.players);
}

function log(state: GameState, event: LogEvent) {
  const seq = (state.log.at(-1)?.seq ?? 0) + 1;
  state.log = [...state.log, { ...event, seq }].slice(-LOG_LIMIT);
}

export function mustAct({ phase, current }: GameState, player: number): boolean {
  return phase === "playing" && current === player;
}

export function viewFor({ bag, used, ...open }: GameState, player: number): GameView {
  return { ...open, bagCount: bag.length, usedCount: used.length, you: { index: player } };
}
