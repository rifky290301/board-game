import { z } from "zod";
import type { GameModule } from "../core/game";
import { chooseBotAction } from "./bot";
import { applyAction, createGame, mustAct, viewFor } from "./engine/game";
import { MAX_PLAYERS, MIN_PLAYERS } from "./engine/rules";
import { DEFAULT_MAP_ID, MAP_IDS } from "./maps";
import { COLORS, type Action, type GameState, type GameView } from "./types";

/** Everyone reads three tickets at the start, so that takes at least this long. */
const MIN_SETUP_SECONDS = 60;
/** The price of a tunnel is a surprise, so there is always time to think about it. */
const TUNNEL_SECONDS = 15;

const settings = z.object({
  mapId: z.enum(MAP_IDS).default(DEFAULT_MAP_ID),
  /** Whether to use the tunnel rule. */
  tunnels: z.boolean().default(false),
  /** Whether to use the station rule. */
  stations: z.boolean().default(false),
});

const id = z.string().max(64);
const payment = z.object({
  color: z.enum(COLORS).nullable(),
  locos: z.number().int().min(0).max(6),
});
const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("drawMarket"), index: z.number().int().min(0).max(4) }),
  z.object({ type: z.literal("drawDeck") }),
  z.object({ type: z.literal("claimRoute"), routeId: id, payment }),
  z.object({ type: z.literal("payTunnel"), payment }),
  z.object({ type: z.literal("leaveTunnel") }),
  z.object({ type: z.literal("buildStation"), cityId: id, payment }),
  z.object({ type: z.literal("drawTickets") }),
  z.object({ type: z.literal("keepTickets"), ticketIds: z.array(id).max(3) }),
  z.object({ type: z.literal("pass") }),
]);

export type TrainSettings = z.infer<typeof settings>;

export interface TrainTypes {
  settings: TrainSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** "Keliling Nusantara": claim routes on a map to connect the places on your tickets. */
export const trainGame: GameModule<TrainTypes> = {
  id: "train",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: (settings, playerCount, rng) => createGame({ ...settings, playerCount, rng }),
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction,
  fallbackActions(state, player) {
    const { offer } = state.players[player]!;
    return [
      ...(offer ? [{ type: "keepTickets", ticketIds: offer.ticketIds } as const] : []),
      { type: "leaveTunnel" },
      { type: "drawDeck" },
      ...state.market.map((_, index) => ({ type: "drawMarket", index }) as const),
      { type: "drawTickets" },
      { type: "pass" },
    ];
  },

  clockSeconds: ({ phase }, turnSeconds) =>
    phase === "setup" && turnSeconds > 0 ? Math.max(turnSeconds, MIN_SETUP_SECONDS) : turnSeconds,
  decisionSeconds: (_before, { attempt }) => (attempt ? TUNNEL_SECONDS : 0),
  // The second card of a turn follows quickly.
  botPace: ({ drewCard }) => (drewCard ? 0.5 : 1),
};
