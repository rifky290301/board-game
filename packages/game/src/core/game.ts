import type { Rng } from "./rng";

export const BOT_LEVELS = ["easy", "medium", "hard"] as const;
export type BotLevel = (typeof BOT_LEVELS)[number];

/** What rooms and clients read from the state of any game, and from a player's view of it. */
export interface Progress {
  /** "finished" ends the game. The other phases are up to each game. */
  phase: string;
  /** Goes up whenever moves that are still on their way have come too late. */
  turn: number;
}

/** Checks data that comes from a client. Every zod schema fits. */
export interface Schema<Value> {
  safeParse(data: unknown): { success: true; data: Value } | { success: false };
}

/** The types that one game is made of. */
export interface GameTypes {
  /** What the room creator can choose. */
  settings: object;
  state: Progress;
  action: unknown;
  /** What one player is allowed to know. This is all that clients and bots get. */
  view: Progress;
}

/**
 * The rules of one game, in the form that a room can run without knowing the game.
 * Nothing in here keeps time or remembers anything: the state goes in and comes out.
 */
export interface GameModule<T extends GameTypes = GameTypes> {
  readonly id: string;
  readonly minPlayers: number;
  readonly maxPlayers: number;
  /** Checks settings from a client. Every setting needs a default. */
  readonly settings: Schema<T["settings"]>;
  /** Checks the form of an action from a client; `apply` checks whether it is legal. */
  readonly action: Schema<T["action"]>;

  create(settings: T["settings"], playerCount: number, rng: Rng): T["state"];
  /** Returns the new state. Throws a GameError when the action is illegal. */
  apply(state: T["state"], player: number, action: T["action"], rng: Rng): T["state"];
  viewFor(state: T["state"], player: number): T["view"];
  /** Whether the game is waiting for this player to do something. */
  mustAct(state: T["state"], player: number): boolean;

  chooseBotAction(view: T["view"], level: BotLevel, rng: Rng): T["action"];
  /** Simple actions to try in this order when a bot fails. One of them must be legal. */
  fallbackActions(state: T["state"], player: number): T["action"][];

  /** How long this turn or phase takes, given what the room creator chose. 0 is no limit. */
  clockSeconds(state: T["state"], turnSeconds: number): number;
  /** The least time that must be left after this step, for a decision nobody saw coming. */
  decisionSeconds(before: T["state"], after: T["state"]): number;
  /**
   * What happens to a player whose time is up. Without it, or when it gives null, a bot plays
   * on for them until the game no longer waits for them.
   */
  timeUpAction?(state: T["state"], player: number): T["action"] | null;
  /** How long bots wait before they act, where 1 is normal. `people` is whether anyone else is busy. */
  botPace(state: T["state"], people: boolean): number;
}

/** An illegal action. Every game has its own codes. */
export class GameError<Code extends string = string> extends Error {
  constructor(readonly code: Code) {
    super(code);
    this.name = "GameError";
  }
}
