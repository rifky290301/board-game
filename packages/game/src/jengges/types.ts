export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
/** Points that end the game. */
export const TARGETS = [250, 500, 1000] as const;
/** How many of the top discards can be taken at once. Never more than there are players. */
export const TAKE_LIMITS = [1, 2, 3, 4] as const;

export type Target = (typeof TARGETS)[number];
export type TakeLimit = (typeof TAKE_LIMITS)[number];
export type RuleErrorCode = "gameFinished" | "notYourTurn";

export interface Action {
  type: "pass";
}

export interface GameView {
  phase: "playing" | "finished";
  turn: number;
  current: number;
  you: { index: number };
}

export interface GameState extends Omit<GameView, "you"> {
  playerCount: number;
}
