import { z } from "zod";
import type { GameModule } from "../core/game";
import { chooseBotAction } from "./bot";
import { legalMoves } from "./engine/board";
import { applyAction, createGame, mustAct, viewFor } from "./engine/game";
import { MAX_PLAYERS, MIN_PLAYERS, SIZE, trayCount } from "./engine/rules";
import { MOTIFS, type Action, type GameState, type GameView } from "./types";

const settings = z.object({});

const action = z.object({
  type: z.literal("take"),
  from: z.union([z.literal("table"), z.number().int().min(0).max(trayCount(MAX_PLAYERS) - 1)]),
  motif: z.enum(MOTIFS),
  rack: z.number().int().min(0).max(SIZE - 1).nullable(),
});

export type BatikSettings = z.infer<typeof settings>;

export interface BatikTypes {
  settings: BatikSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** "Batik Nusantara": take patches from the trays and sew the finest cloth. */
export const batikGame: GameModule<BatikTypes> = {
  id: "batik",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: (_settings, playerCount, rng) => createGame({ playerCount, rng }),
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction,
  fallbackActions: (state, player) => legalMoves(state, player),

  clockSeconds: (_state, turnSeconds) => turnSeconds,
  decisionSeconds: () => 0,
  // After a round everyone wants to see what was sewn before the next patches are gone.
  botPace: ({ round, log }) => (round > 1 && log.at(-1)?.type === "round" ? 3 : 1),
};
