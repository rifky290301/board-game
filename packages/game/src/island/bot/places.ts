import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { BONUS_FROM, harboursOf } from "../cards";
import { chances } from "../land";
import { mapOf } from "../map";
import { openSpots, spotError } from "../rules";
import type { GameView, Resource, Table } from "../types";

/** How much chance decides where a bot settles. */
const NOISE: Record<BotLevel, number> = { easy: 9, medium: 2.5, hard: 0 };
/** Something new is worth as much as this many more chances of something you have. */
const VARIETY = 1.6;
const SPECIAL_HARBOUR = 0.25;
const HARBOUR = 1;
/** What a bonus point is worth when choosing the first villages. */
const EARLY_BONUS: Record<BotLevel, number> = { easy: 0, medium: 1.5, hard: 3 };

export function tileWorth({ land }: Table, tile: number): number {
  return chances(land.numbers[tile]!);
}

/** What one player harvests, in chances out of 36 per roll. */
export function harvestAt(table: Table, spot: number): { resource: Resource; chance: number }[] {
  const { land } = table;
  return mapOf(table).spots[spot]!.tiles.flatMap((tile) => {
    const resource = land.terrain[tile]!;
    return resource === "volcano" ? [] : [{ resource, chance: chances(land.numbers[tile]!) }];
  });
}

/** How good a spot is for someone who already has these resources. */
export function spotWorth(table: Table, spot: number, owned: ReadonlySet<Resource>): number {
  const harvest = harvestAt(table, spot);
  const fresh = new Set(harvest.map(({ resource }) => resource).filter((resource) => !owned.has(resource)));
  const worth = harvest.reduce((sum, { chance }) => sum + chance, 0) + VARIETY * fresh.size;
  const { paths } = mapOf(table);
  const harbour = table.land.harbours.find(({ path }) => paths[path]!.spots.includes(spot));
  if (!harbour) return worth;
  if (!harbour.resource) return worth + HARBOUR;
  const own = harvest.filter(({ resource }) => resource === harbour.resource);
  return worth + SPECIAL_HARBOUR * (1 + own.reduce((sum, { chance }) => sum + chance, 0));
}

/** Whether a village here brings the bonus for harbours to this player. */
export function winsHarbourBonus(table: Table, player: number, spot: number): boolean {
  const holder = table.bonuses.harbour;
  const { paths } = mapOf(table);
  if (holder === player || !table.land.harbours.some(({ path }) => paths[path]!.spots.includes(spot))) return false;
  const count = harboursOf(table, player) + 1;
  return count >= BONUS_FROM && (holder === null || count > harboursOf(table, holder));
}

export function ownedResources(table: Table, player: number): Set<Resource> {
  const spots = mapOf(table).spots.filter(({ id }) => table.buildings[id]?.player === player);
  return new Set(spots.flatMap(({ id }) => harvestAt(table, id).map(({ resource }) => resource)));
}

export function chooseSettlement(view: GameView, level: BotLevel, rng: Rng): { spot: number; path: number } {
  const { spots, paths } = mapOf(view);
  const owned = ownedResources(view, view.you.index);
  const noise = () => rng() * NOISE[level];
  const bonus = (id: number) => (winsHarbourBonus(view, view.you.index, id) ? EARLY_BONUS[level] : 0);
  const spot = best(openSpots(view), (id) => spotWorth(view, id, owned) + bonus(id) + noise());
  const known = new Set([...owned, ...harvestAt(view, spot).map(({ resource }) => resource)]);
  const path = best(spots[spot]!.paths, (id) => {
    const end = paths[id]!.spots.find((each) => each !== spot)!;
    // The next village can be at the end of a second road.
    const further = spots[end]!.neighbours.filter((each) => each !== spot && !spotError(view, each));
    return Math.max(0, ...further.map((each) => spotWorth(view, each, known))) + noise();
  });
  return { spot, path };
}

export function best(items: readonly number[], score: (item: number) => number): number {
  let top = items[0]!;
  let high = -Infinity;
  for (const item of items) {
    const value = score(item);
    if (value > high) [top, high] = [item, value];
  }
  return top;
}

