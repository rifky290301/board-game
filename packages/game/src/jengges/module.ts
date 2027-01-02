import { z } from "zod";
import type { GameModule } from "../core/game";
import { chooseBotAction } from "./bot";
import { CARD_COUNT } from "./engine/cards";
import { applyAction, createGame, mustAct, viewFor } from "./engine/game";
import {
  DEFAULT_HAND_SIZE,
  HAND_SIZES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  TAKE_LIMITS,
  TARGETS,
  type Action,
  type GameState,
  type GameView,
} from "./types";

/** To look at the cards of everyone after a round. */
const SCORING_SECONDS = 30;
/** Everyone first sees how the cards are shuffled and dealt. */
const DEAL_SECONDS = 5;

const settings = z.object({
  target: z.union(TARGETS.map((target) => z.literal(target))).default(500),
  hand: z.union(HAND_SIZES.map((size) => z.literal(size))).default(DEFAULT_HAND_SIZE),
  take: z.union(TAKE_LIMITS.map((limit) => z.literal(limit))).default(MAX_PLAYERS),
});

const card = z.number().int().min(0).max(CARD_COUNT - 1);
const cards = z.array(card).min(1).max(CARD_COUNT);

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("draw") }),
  z.object({ type: z.literal("take"), count: z.number().int().min(1).max(MAX_PLAYERS), cards }),
  z.object({ type: z.literal("show"), cards }),
  z.object({ type: z.literal("discard"), card }),
  z.object({ type: z.literal("close"), card }),
  z.object({ type: z.literal("ready") }),
]);

export type JenggesSettings = z.infer<typeof settings>;

export interface JenggesTypes {
  settings: JenggesSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** "Jengges": a rummy from the Jombang area. Collect runs and sets, and close with your last card. */
export const jenggesGame: GameModule<JenggesTypes> = {
  id: "jengges",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: ({ target, hand, take }, playerCount, rng) => createGame({ playerCount, target, handSize: hand, take, rng }),
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction,
  fallbackActions({ phase, drawn, players }, player) {
    if (phase === "scoring") return [{ type: "ready" }];
    if (!drawn) return [{ type: "draw" }];
    return players[player]!.hand.map((card) => ({ type: "discard", card }));
  },

  clockSeconds: ({ phase, log }, turnSeconds) => {
    if (turnSeconds === 0) return 0;
    if (phase === "scoring") return Math.min(turnSeconds, SCORING_SECONDS);
    return log.at(-1)?.type === "round" ? turnSeconds + DEAL_SECONDS : turnSeconds;
  },
  decisionSeconds: () => 0,
  timeUpAction: ({ phase }) => (phase === "scoring" ? { type: "ready" } : null),
  botPace: ({ phase, drawn, log }) => {
    switch (log.at(-1)?.type) {
      // As long as shuffling and dealing take.
      case "round":
        return 4.6;
      // The others want to see the combination, and where the cards go.
      case "take":
        return 3;
      case "show":
        return 1.8;
      // Taking a card is quick.
      default:
        return phase === "playing" && !drawn ? 0.8 : 1.1;
    }
  },
};
