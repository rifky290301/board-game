import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { COSTS, goods, missing, plus } from "../goods";
import { mapOf } from "../map";
import { countPieces, marketRate, PIECE_LIMITS, placesFor, spotError } from "../rules";
import { RESOURCES, type GameView, type Goods, type Piece, type Table } from "../types";
import { harvestAt, ownedResources, spotWorth, winsHarbourBonus } from "./places";

/** A way to the next point. */
export interface Plan {
  /** What to build first. */
  piece: Piece;
  at: number;
  /** The price of that, and of everything up to the point. */
  step: Goods;
  price: Goods;
  score: number;
}

const NOISE: Record<BotLevel, number> = { easy: 1, medium: 0.35, hard: 0 };
const MAX_ROADS = 4;
/** What a better harvest counts for, next to the point itself. */
const HARVEST = 0.05;

/** What a player harvests per roll, in chances out of 36. */
export function incomeOf(table: Table, player: number): Goods {
  const income = goods();
  table.buildings.forEach((building, spot) => {
    if (building?.player !== player) return;
    for (const { resource, chance } of harvestAt(table, spot)) income[resource] += chance * (building.town ? 2 : 1);
  });
  return income;
}

/** What this player could work towards, best first. */
export function makePlans(view: GameView, level: BotLevel, rng: Rng): Plan[] {
  const { index, hand } = view.you;
  const income = incomeOf(view, index);
  const owned = ownedResources(view, index);
  const rates = goods();
  for (const resource of RESOURCES) rates[resource] = marketRate(view, index, resource);
  const overall = RESOURCES.reduce((sum, resource) => sum + income[resource] / rates[resource], 0);

  /** About how many rolls it takes to get what is missing, by harvest or at the market. */
  const wait = (price: Goods) => {
    const need = missing(hand, price);
    return RESOURCES.reduce((sum, each) => sum + (36 * need[each]) / (income[each] + overall + 0.5), 0);
  };
  const plan = (piece: Piece, at: number, price: Goods, gain: number): Plan => ({
    piece,
    at,
    step: COSTS[piece],
    price,
    score: (gain * (1 + (rng() - 0.5) * NOISE[level])) / (4 + wait(price)),
  });

  /** The point for a village, and maybe another one for its harbour. */
  const villageGain = (spot: number) =>
    1 + HARVEST * spotWorth(view, spot, owned) + (level !== "easy" && winsHarbourBonus(view, index, spot) ? 1 : 0);

  const plans: Plan[] = [];
  for (const spot of placesFor(view, index, "town")) {
    const more = harvestAt(view, spot).reduce((sum, { chance }) => sum + chance, 0);
    plans.push(plan("town", spot, COSTS.town, 1 + HARVEST * more));
  }
  for (const spot of placesFor(view, index, "village")) {
    plans.push(plan("village", spot, COSTS.village, villageGain(spot)));
  }
  const pieces = countPieces(view, index);
  if (pieces.village < PIECE_LIMITS.village) {
    for (const { spot, roads } of reachable(view, index, PIECE_LIMITS.road - pieces.road)) {
      const price = roads.reduce((sum) => plus(sum, COSTS.road), COSTS.village);
      plans.push(plan("road", roads[0]!, price, villageGain(spot)));
    }
  }
  return plans.sort((a, b) => b.score - a.score);
}

/** The free spots that need more roads first, each with the shortest way to it. */
function reachable(table: Table, player: number, roadsLeft: number): { spot: number; roads: number[] }[] {
  const { buildings, roads } = table;
  const { spots: places, paths } = mapOf(table);
  const passable = (spot: number) => !buildings[spot] || buildings[spot].player === player;
  const ways = new Map<number, number[]>();
  for (const { id, spots } of paths) if (roads[id] === player) for (const spot of spots) ways.set(spot, []);
  const found: { spot: number; roads: number[] }[] = [];
  // A Map also visits what is added on the way, so this goes outwards step by step.
  for (const [spot, way] of ways) {
    if (way.length > 0 && !spotError(table, spot)) found.push({ spot, roads: way });
    if (way.length >= Math.min(MAX_ROADS, roadsLeft) || !passable(spot)) continue;
    for (const id of places[spot]!.paths) {
      const end = paths[id]!.spots.find((each) => each !== spot)!;
      if (roads[id] === null && !ways.has(end)) ways.set(end, [...way, id]);
    }
  }
  return found;
}
