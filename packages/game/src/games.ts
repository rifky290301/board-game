import type { GameModule } from "./core/game";
import type { RuleErrorCode as RestaurantErrorCode } from "./restaurant/engine/error";
import { restaurantGame, type RestaurantTypes } from "./restaurant/module";
import type { RuleErrorCode as TrainErrorCode } from "./train/engine/game";
import { trainGame, type TrainTypes } from "./train/module";

/** Every game that a room can play. A new game starts with a line here and in `GAMES`. */
export interface Games {
  train: TrainTypes;
  restaurant: RestaurantTypes;
}

export type GameId = keyof Games;
export type SettingsOf<Id extends GameId> = Games[Id]["settings"];
export type ActionOf<Id extends GameId> = Games[Id]["action"];
export type ViewOf<Id extends GameId> = Games[Id]["view"];
/** Why a game can refuse an action. */
export type GameErrorCode = TrainErrorCode | RestaurantErrorCode;

export const GAMES: { readonly [Id in GameId]: GameModule<Games[Id]> } = {
  train: trainGame,
  restaurant: restaurantGame,
};
export const GAME_IDS = Object.keys(GAMES) as GameId[];
