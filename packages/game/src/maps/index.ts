import { bali } from "./bali";
import { banten } from "./banten";
import type { GameMap } from "./define";
import { jabar } from "./jabar";
import { jakarta } from "./jakarta";
import { jateng } from "./jateng";
import { jatim } from "./jatim";

export type { City, GameMap, LabelSide, Route, Ticket } from "./define";

export const MAP_IDS = ["jakarta", "jabar", "jateng", "jatim", "bali", "banten"] as const;
export type MapId = (typeof MAP_IDS)[number];
export const DEFAULT_MAP_ID: MapId = "jakarta";

const maps: Record<MapId, GameMap> = { jakarta, jabar, jateng, jatim, bali, banten };

export function getMap(id: MapId): GameMap {
  return maps[id];
}
