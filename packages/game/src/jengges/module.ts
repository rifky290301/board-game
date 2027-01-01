import { z } from "zod";
import { GameError, type GameModule } from "../core/game";
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  TAKE_LIMITS,
  TARGETS,
  type Action,
  type GameState,
  type GameView,
  type RuleErrorCode,
} from "./types";

const settings = z.object({
  target: z.union(TARGETS.map((target) => z.literal(target))).default(500),
  take: z.union(TAKE_LIMITS.map((limit) => z.literal(limit))).default(MAX_PLAYERS),
});
const action = z.object({ type: z.literal("pass") });

export type JenggesSettings = z.infer<typeof settings>;

export interface JenggesTypes {
  settings: JenggesSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** "Jengges": a rummy from the Jombang area. Only registered for now: everyone passes once. */
export const jenggesGame: GameModule<JenggesTypes> = {
  id: "jengges",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: (_settings, playerCount) => ({ phase: "playing", turn: 1, current: 0, playerCount }),
  apply(state, player) {
    if (state.phase === "finished") throw new GameError<RuleErrorCode>("gameFinished");
    if (state.current !== player) throw new GameError<RuleErrorCode>("notYourTurn");
    const last = player === state.playerCount - 1;
    return { ...state, turn: state.turn + 1, current: last ? player : player + 1, phase: last ? "finished" : "playing" };
  },
  viewFor: ({ phase, turn, current }, player) => ({ phase, turn, current, you: { index: player } }),
  mustAct: ({ phase, current }, player) => phase === "playing" && current === player,

  chooseBotAction: () => ({ type: "pass" }),
  fallbackActions: () => [{ type: "pass" }],

  clockSeconds: (_state, turnSeconds) => turnSeconds,
  decisionSeconds: () => 0,
  botPace: () => 1,
};
