import { z } from "zod";
import type { GameModule } from "../core/game";
import { chooseBotAction } from "./bot";
import { applyAction, createGame, mustAct, viewFor } from "./game";
import { goods, total } from "./goods";
import { MAP_IDS, mapOf, MAPS, type IslandMap } from "./map";
import { openSpots, victimsAt } from "./rules";
import { CARDS, MAX_PLAYERS, MIN_PLAYERS, PIECES, RESOURCES, type Action, type GameState, type GameView } from "./types";

/** Everyone first has to get to know the island. */
const MIN_SETTLE_SECONDS = 60;
/** For rolling the dice and for what a 7 brings. */
const MAX_SIDE_SECONDS = 30;
const DEAL_SECONDS = 20;

/** A shape of island, or a different one every time. */
export const MAP_CHOICES = [...MAP_IDS, "random"] as const;
export type MapChoice = (typeof MAP_CHOICES)[number];

const settings = z.object({ map: z.enum(MAP_CHOICES).default("crescent") });

/** A place on any of the maps. The rules check whether the map of the game has it. */
const placeOn = (places: Exclude<keyof IslandMap, "harbourPaths">) =>
  z.number().int().min(0).max(Math.max(...MAP_IDS.map((id) => MAPS[id][places].length)) - 1);
const player = z.number().int().min(0).max(MAX_PLAYERS - 1);
const id = z.number().int().min(0).max(1_000_000);
const resource = z.enum(RESOURCES);
const count = z.number().int().min(0).max(200);
const bundle = z.object({ teak: count, brick: count, rice: count, buffalo: count, iron: count });

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("settle"), spot: placeOn("spots"), path: placeOn("paths") }),
  z.object({ type: z.literal("roll") }),
  z.object({ type: z.literal("drop"), goods: bundle }),
  z.object({ type: z.literal("moveBoars"), tile: placeOn("tiles"), victim: player.nullable() }),
  z.object({ type: z.literal("build"), piece: z.enum(PIECES), at: placeOn("paths"), help: bundle.optional() }),
  z.object({ type: z.literal("buyCard"), card: z.enum(CARDS) }),
  z.object({ type: z.literal("playCard"), card: z.enum(CARDS), tile: placeOn("tiles").nullable() }),
  z.object({ type: z.literal("market"), give: resource, take: resource }),
  z.object({ type: z.literal("propose"), give: bundle, take: bundle }),
  z.object({ type: z.literal("answer"), dealId: id, agree: z.boolean() }),
  z.object({ type: z.literal("closeDeal"), dealId: id, partner: player.nullable() }),
  z.object({ type: z.literal("endTurn") }),
]);

export type IslandSettings = z.infer<typeof settings>;

export interface IslandTypes {
  settings: IslandSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** Something legal for this player, without any thought. */
function simpleAction(state: GameState, player: number): Action {
  const { phase, hands, deal } = state;
  switch (phase) {
    case "settle": {
      const spot = openSpots(state)[0]!;
      return { type: "settle", spot, path: mapOf(state).spots[spot]!.paths[0]! };
    }
    case "roll":
      return { type: "roll" };
    case "drop": {
      const dropped = goods();
      for (let left = state.toDrop[player]!; left > 0; left--) {
        dropped[RESOURCES.find((resource) => hands[player]![resource] > dropped[resource])!]++;
      }
      return { type: "drop", goods: dropped };
    }
    case "boars": {
      const tile = state.boars === 0 ? 1 : 0;
      return { type: "moveBoars", tile, victim: victimsAt(state, tile, player, hands.map(total))[0] ?? null };
    }
  }
  if (!deal) return { type: "endTurn" };
  return state.current === player
    ? { type: "closeDeal", dealId: deal.id, partner: null }
    : { type: "answer", dealId: deal.id, agree: false };
}

/** "Juragan Pulau": settle an island, harvest what the land gives, and trade. */
export const islandGame: GameModule<IslandTypes> = {
  id: "island",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create({ map }, playerCount, rng) {
    const shape = map === "random" ? MAP_IDS[Math.floor(rng() * MAP_IDS.length)]! : map;
    return createGame(shape, playerCount, rng);
  },
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction,
  fallbackActions: (state, player) => [simpleAction(state, player)],

  clockSeconds({ phase }, turnSeconds) {
    if (turnSeconds === 0) return 0;
    if (phase === "settle") return Math.max(turnSeconds, MIN_SETTLE_SECONDS);
    return phase === "trade" ? turnSeconds : Math.min(turnSeconds, MAX_SIDE_SECONDS);
  },
  decisionSeconds: (before, after) => (after.deal && after.deal.id !== before.deal?.id ? DEAL_SECONDS : 0),
  // A bot chooses places for someone who is late, but does not spend their goods.
  timeUpAction: (state, player) =>
    state.phase === "roll" || state.phase === "trade" ? simpleAction(state, player) : null,
  botPace({ phase, deal, log }) {
    // The dice roll for a second on the screen, and people want to read what they bring.
    if (log.at(-1)?.type === "roll") return 2.4;
    return phase === "roll" || deal ? 0.7 : 1;
  },
};
