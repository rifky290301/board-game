import type { GameModule } from "./core/game";
import type { RuleErrorCode as TrainErrorCode } from "./train/engine/game";
import { trainGame, type TrainTypes } from "./train/module";

/** Every game that a room can play. A new game starts with a line here and in `GAMES`. */
interface Games {
  train: TrainTypes;
}

export type GameId = keyof Games;
export type SettingsOf<Id extends GameId> = Games[Id]["settings"];
export type ActionOf<Id extends GameId> = Games[Id]["action"];
export type ViewOf<Id extends GameId> = Games[Id]["view"];
/** Why a game can refuse an action. */
export type GameErrorCode = TrainErrorCode;

export const GAMES: { readonly [Id in GameId]: GameModule<Games[Id]> } = { train: trainGame };
export const GAME_IDS = Object.keys(GAMES) as GameId[];
