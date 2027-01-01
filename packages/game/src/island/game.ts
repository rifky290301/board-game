import { GameError } from "../core/game";
import { MAX_PLAYERS, MIN_PLAYERS, ROUNDS, type Action, type GameState, type GameView } from "./types";

export type RuleErrorCode = "gameFinished" | "notYourTurn";

export class RuleError extends GameError<RuleErrorCode> {}

export function createGame(playerCount: number): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Cannot play with ${playerCount} players`);
  }
  return { phase: "playing", turn: 0, current: 0, playerCount };
}

export function mustAct({ phase, current }: GameState, player: number): boolean {
  return phase === "playing" && current === player;
}

export function applyAction(state: GameState, player: number, _action: Action): GameState {
  if (state.phase === "finished") throw new RuleError("gameFinished");
  if (state.current !== player) throw new RuleError("notYourTurn");
  const turn = state.turn + 1;
  return {
    ...state,
    turn,
    current: turn % state.playerCount,
    phase: turn === ROUNDS * state.playerCount ? "finished" : "playing",
  };
}

export function viewFor(state: GameState, player: number): GameView {
  return { ...state, you: { index: player } };
}
