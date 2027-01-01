import { z } from "zod";
import type { GameModule } from "../core/game";
import { applyAction, createGame, mustAct, viewFor } from "./game";
import { MAX_PLAYERS, MIN_PLAYERS, type Action, type GameState, type GameView } from "./types";

const settings = z.object({});
const action = z.object({ type: z.literal("endTurn") });

export type IslandSettings = z.infer<typeof settings>;

export interface IslandTypes {
  settings: IslandSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** "Juragan Pulau": settle an island, harvest what the land gives, and trade. */
export const islandGame: GameModule<IslandTypes> = {
  id: "island",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: (_settings, playerCount) => createGame(playerCount),
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction: () => ({ type: "endTurn" }),
  fallbackActions: () => [{ type: "endTurn" }],

  clockSeconds: (_state, turnSeconds) => turnSeconds,
  decisionSeconds: () => 0,
  botPace: () => 1,
};
