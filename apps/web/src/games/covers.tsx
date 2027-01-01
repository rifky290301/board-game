import type { GameId } from "@kj/game";
import type { ComponentType } from "react";
import { Cover as BatikCover } from "./batik/cover";
import { Cover as IslandCover } from "./island/cover";
import { Cover as JenggesCover } from "./jengges/cover";
import { Cover as RestaurantCover } from "./restaurant/cover";
import { Cover as TrainCover } from "./train/cover";

/** The picture of each game on the front page, in the order in which the games are shown there. */
const COVERS: Record<GameId, ComponentType<{ className?: string }>> = {
  train: TrainCover,
  restaurant: RestaurantCover,
  island: IslandCover,
  batik: BatikCover,
  jengges: JenggesCover,
};
export const GAME_LIST = Object.keys(COVERS) as GameId[];

export function GameCover({ gameId, className }: { gameId: GameId; className?: string }) {
  const Cover = COVERS[gameId];
  return <Cover className={className} />;
}
