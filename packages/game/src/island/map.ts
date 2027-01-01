/**
 * The shape of the island: a crescent around a bay in the south. Tiles are hexagons with a flat
 * top. Their corners are the spots for villages, and their sides the paths for roads.
 */

export interface Tile {
  id: number;
  x: number;
  y: number;
  /** Clockwise, starting in the east. */
  spots: number[];
  neighbours: number[];
}

export interface Spot {
  id: number;
  x: number;
  y: number;
  tiles: number[];
  paths: number[];
  /** The spots at the other end of its paths. */
  neighbours: number[];
}

export interface Path {
  id: number;
  spots: [number, number];
  /** One on the coast, two inland. */
  tiles: number[];
}

/** From west to east: the rows with a tile. Rows are half a tile high, so columns alternate. */
const COLUMNS = [
  [-1, 1, 3],
  [-2, 0, 2, 4],
  [-3, -1, 1],
  [-4, -2, 0],
  [-3, -1, 1],
  [-4, -2, 0, 2],
  [-1, 1],
];
const HARBOUR_COUNT = 8;
/** In half sides across and half heights down, so that every place has whole numbers. */
const CORNERS = [
  [2, 0],
  [1, 1],
  [-1, 1],
  [-2, 0],
  [-1, -1],
  [1, -1],
] as const;
const HALF_HEIGHT = Math.sqrt(3) / 2;

export const TILES: Tile[] = [];
export const SPOTS: Spot[] = [];
export const PATHS: Path[] = [];

const spotAt = new Map<string, Spot>();
const pathAt = new Map<string, Path>();

function findSpot(x: number, y: number): Spot {
  const key = `${x},${y}`;
  let spot = spotAt.get(key);
  if (!spot) {
    spot = { id: SPOTS.length, x: x / 2, y: y * HALF_HEIGHT, tiles: [], paths: [], neighbours: [] };
    spotAt.set(key, spot);
    SPOTS.push(spot);
  }
  return spot;
}

function findPath(a: Spot, b: Spot): Path {
  const key = [a.id, b.id].sort((x, y) => x - y).join();
  let path = pathAt.get(key);
  if (!path) {
    path = { id: PATHS.length, spots: [a.id, b.id], tiles: [] };
    pathAt.set(key, path);
    PATHS.push(path);
    a.paths.push(path.id);
    b.paths.push(path.id);
    a.neighbours.push(b.id);
    b.neighbours.push(a.id);
  }
  return path;
}

COLUMNS.forEach((rows, i) => {
  const column = 3 * (i - (COLUMNS.length - 1) / 2);
  for (const row of rows) {
    const corners = CORNERS.map(([x, y]) => findSpot(column + x, row + y));
    const id = TILES.length;
    TILES.push({ id, x: column / 2, y: row * HALF_HEIGHT, spots: corners.map((c) => c.id), neighbours: [] });
    corners.forEach((corner, k) => {
      corner.tiles.push(id);
      findPath(corner, corners[(k + 1) % corners.length]!).tiles.push(id);
    });
  }
});
for (const { tiles } of PATHS) {
  const [a, b] = tiles;
  if (b === undefined) continue;
  TILES[a!]!.neighbours.push(b);
  TILES[b]!.neighbours.push(a!);
}

/** The paths along the sea, in the order in which you would walk around the island. */
export const COAST: number[] = walkCoast();

function walkCoast(): number[] {
  const isCoast = (id: number) => PATHS[id]!.tiles.length === 1;
  const start = PATHS.find(({ id }) => isCoast(id))!;
  const walk = [start.id];
  let at = start.spots[1];
  while (at !== start.spots[0]) {
    const next = SPOTS[at]!.paths.find((id) => isCoast(id) && id !== walk.at(-1))!;
    walk.push(next);
    at = PATHS[next]!.spots.find((spot) => spot !== at)!;
  }
  return walk;
}

/** Spread evenly around the island. */
export const HARBOUR_PATHS: number[] = Array.from(
  { length: HARBOUR_COUNT },
  (_, i) => COAST[Math.floor((i * COAST.length) / HARBOUR_COUNT)]!,
);
