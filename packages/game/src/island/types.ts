export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 4;
/** The game ends after this many rounds, until it can be won with points. */
export const ROUNDS = 10;

export interface GameState {
  phase: "playing" | "finished";
  /** Counts the turns of all players together, from 0. */
  turn: number;
  current: number;
  playerCount: number;
}

export type Action = { type: "endTurn" };

export interface GameView extends GameState {
  you: { index: number };
}
