import { seededRng, shuffle, type Rng } from "../core/rng";
import { MAPS, type MapId, type Tile } from "./map";
import { RESOURCES, type Land, type Resource, type Terrain } from "./types";

export const TILE_COUNTS: Record<Terrain, number> = { teak: 5, brick: 4, rice: 5, buffalo: 4, iron: 3, volcano: 1 };
/** One for every tile but the volcano. */
const NUMBERS = [2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 9, 10, 10, 11, 12];
/** No resource may be much more or less likely per tile than the others. */
const FAIR_CHANCES = { min: 2.7, max: 4.3 };
const MAX_CLUSTER = 3;
const ATTEMPTS = 2000;

/** In how many of the 36 rolls this number comes up. */
export function chances(number: number | null): number {
  return number === null ? 0 : 6 - Math.abs(7 - number);
}

const isBusy = (number: number | null) => chances(number) === 5;

/** Lays out the tiles, the numbers and the harbours. */
export function createLand(map: MapId, rng: Rng): Land {
  const { tiles, harbourPaths } = MAPS[map];
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const terrain = shuffle(
      (Object.keys(TILE_COUNTS) as Terrain[]).flatMap((kind) => Array<Terrain>(TILE_COUNTS[kind]).fill(kind)),
      rng,
    );
    const numbers = placeNumbers(tiles, terrain, rng);
    if (!numbers || !isFair(tiles, terrain, numbers)) continue;
    const trades = shuffle<Resource | null>([...RESOURCES, null, null, null], rng);
    return { map, terrain, numbers, harbours: harbourPaths.map((path, i) => ({ path, resource: trades[i]! })) };
  }
  throw new Error("No fair island found");
}

/** Always the same island for a shape, for pictures of the game. */
export function sampleLand(map: MapId): Land {
  return createLand(map, seededRng(4));
}

/** Keeps the busiest numbers, 6 and 8, apart. Null when that did not work out. */
function placeNumbers(tiles: Tile[], terrain: Terrain[], rng: Rng): (number | null)[] | null {
  const numbers = Array<number | null>(tiles.length).fill(null);
  const open = shuffle(tiles.filter(({ id }) => terrain[id] !== "volcano"), rng);
  for (const number of shuffle(NUMBERS.filter(isBusy), rng)) {
    const at = open.findIndex(({ neighbours }) => !neighbours.some((id) => isBusy(numbers[id]!)));
    if (at < 0) return null;
    numbers[open.splice(at, 1)[0]!.id] = number;
  }
  const rest = shuffle(NUMBERS.filter((number) => !isBusy(number)), rng);
  open.forEach(({ id }, i) => (numbers[id] = rest[i]!));
  return numbers;
}

function isFair(tiles: Tile[], terrain: Terrain[], numbers: (number | null)[]): boolean {
  return RESOURCES.every((resource) => {
    const same = tiles.filter(({ id }) => terrain[id] === resource);
    const average = same.reduce((sum, { id }) => sum + chances(numbers[id]!), 0) / same.length;
    if (average < FAIR_CHANCES.min || average > FAIR_CHANCES.max) return false;
    return same.every(({ id }) => clusterSize(tiles, terrain, id) <= MAX_CLUSTER);
  });
}

function clusterSize(tiles: Tile[], terrain: Terrain[], start: number): number {
  const cluster = new Set([start]);
  for (const id of cluster) {
    for (const next of tiles[id]!.neighbours) if (terrain[next] === terrain[start]) cluster.add(next);
  }
  return cluster.size;
}
