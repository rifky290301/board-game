/** Everything that the screens of the train game need. Rooms use `./module` instead. */
export { chooseBotAction } from "./bot";
export { applyAction, createGame, mustAct, RuleError, viewFor, type RuleErrorCode } from "./engine/game";
export { isConnected } from "./engine/graph";
export * from "./engine/rules";
export { borrowRoutes, rivalRoutesAt, routesOf } from "./engine/scoring";
export {
  DEFAULT_MAP_ID,
  getMap,
  MAP_IDS,
  type City,
  type GameMap,
  type MapId,
  type Route,
  type Ticket,
} from "./maps";
export type { TrainSettings } from "./module";
export * from "./types";
