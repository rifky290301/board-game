import type { GameMap } from "./define";
import { jakarta } from "./jakarta";

export type { City, GameMap, LabelSide, Route, Ticket } from "./define";

const maps: Record<string, GameMap> = { [jakarta.id]: jakarta };

export const DEFAULT_MAP_ID = jakarta.id;

export function getMap(id: string): GameMap {
  const map = maps[id];
  if (!map) throw new Error(`Unknown map: ${id}`);
  return map;
}
