import type { RuleErrorCode } from "@kj/game/island";
import type { IslandDictionary } from "./id";

export const islandErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  notYourTurn: "It is not your turn yet.",
};

export const islandEn: IslandDictionary = {
  tagline: "Found villages on a new island, harvest what the land gives, and trade with your rivals.",
  unfinished: "This game is still being made. For now, only the turns go around.",
  endTurn: "End turn",
};
