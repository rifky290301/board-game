/**
 * The shapes that an island can have. Tiles are hexagons with a flat top. Their corners are the
 * spots for villages, and their sides the paths for roads. Every shape has the same number of
 * tiles and harbours, so that the same goods, prices and points suit all of them.
 */

export const MAP_IDS = ["crescent", "lagoon", "turtle", "butterfly"] as const;
export type MapId = (typeof MAP_IDS)[number];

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
  /** One at the water, two inland. */
  tiles: number[];
}

export interface IslandMap {
  tiles: Tile[];
  spots: Spot[];
  paths: Path[];
  /** The paths along the sea, in the order in which you would walk around the island. */
  coast: number[];
  /** The same around the water in the middle; empty without any. */
  lagoon: number[];
  /** Spread evenly along the coast. */
  harbourPaths: number[];
}

interface Shape {
  /** From west to east: the rows with a tile. Rows are half a tile high, so columns alternate. */
  columns: number[][];
  /** Where on the coast the harbours start, so that their signs have room. */
  firstHarbour: number;
}

const SHAPES: Record<MapId, Shape> = {
  /** Around a bay in the south. */
  crescent: {
    columns: [[-1, 1, 3], [-2, 0, 2, 4], [-3, -1, 1], [-4, -2, 0], [-3, -1, 1], [-4, -2, 0, 2], [-1, 1]],
    firstHarbour: 0,
  },
  /** A ring around the water. */
  lagoon: {
    columns: [[-2, 0], [-3, -1, 1, 3], [-4, -2, 2, 4], [-3, 3], [-4, -2, 2, 4], [-3, -1, 1, 3], [0, 2]],
    firstHarbour: 10,
  },
  /** Swims to the east. */
  turtle: {
    columns: [[0], [-3, -1, 1, 3], [-2, 0, 2], [-3, -1, 1, 3], [-4, -2, 0, 2, 4], [-5, -1, 1, 5], [0]],
    firstHarbour: 10,
  },
  /** Two wings that only meet in the middle. */
  butterfly: {
    columns: [[-3, -1, 3], [-4, -2, 0, 2], [-3, -1, 1], [0, 2], [-3, -1, 1], [-4, -2, 0, 2], [-3, -1, 3]],
    firstHarbour: 4,
  },
};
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

export const MAPS = Object.fromEntries(MAP_IDS.map((id) => [id, buildMap(SHAPES[id])])) as Record<MapId, IslandMap>;

/** The shape of the island in this game. */
export function mapOf({ land }: { land: { map: MapId } }): IslandMap {
  return MAPS[land.map];
}

function buildMap({ columns, firstHarbour }: Shape): IslandMap {
  const tiles: Tile[] = [];
  const spots: Spot[] = [];
  const paths: Path[] = [];
  const spotAt = new Map<string, Spot>();
  const pathAt = new Map<string, Path>();

  const findSpot = (x: number, y: number): Spot => {
    const key = `${x},${y}`;
    let spot = spotAt.get(key);
    if (!spot) {
      spot = { id: spots.length, x: x / 2, y: y * HALF_HEIGHT, tiles: [], paths: [], neighbours: [] };
      spotAt.set(key, spot);
      spots.push(spot);
    }
    return spot;
  };
  const findPath = (a: Spot, b: Spot): Path => {
    const key = [a.id, b.id].sort((x, y) => x - y).join();
    let path = pathAt.get(key);
    if (!path) {
      path = { id: paths.length, spots: [a.id, b.id], tiles: [] };
      pathAt.set(key, path);
      paths.push(path);
      a.paths.push(path.id);
      b.paths.push(path.id);
      a.neighbours.push(b.id);
      b.neighbours.push(a.id);
    }
    return path;
  };

  columns.forEach((rows, i) => {
    const column = 3 * (i - (columns.length - 1) / 2);
    for (const row of rows) {
      const corners = CORNERS.map(([x, y]) => findSpot(column + x, row + y));
      const id = tiles.length;
      tiles.push({ id, x: column / 2, y: row * HALF_HEIGHT, spots: corners.map((c) => c.id), neighbours: [] });
      corners.forEach((corner, k) => {
        corner.tiles.push(id);
        findPath(corner, corners[(k + 1) % corners.length]!).tiles.push(id);
      });
    }
  });
  for (const { tiles: sides } of paths) {
    const [a, b] = sides;
    if (b === undefined) continue;
    tiles[a!]!.neighbours.push(b);
    tiles[b]!.neighbours.push(a!);
  }

  const [coast, lagoon = []] = walkShores(spots, paths);
  const harbourPaths = Array.from(
    { length: HARBOUR_COUNT },
    (_, i) => coast![(firstHarbour + Math.floor((i * coast!.length) / HARBOUR_COUNT)) % coast!.length]!,
  );
  return { tiles, spots, paths, coast: coast!, lagoon, harbourPaths };
}

/** Every line between land and water as a walk along its paths. The longest one is the coast. */
function walkShores(spots: Spot[], paths: Path[]): number[][] {
  const left = new Set(paths.filter(({ tiles }) => tiles.length === 1).map(({ id }) => id));
  const walks: number[][] = [];
  for (const start of left) {
    left.delete(start);
    const walk = [start];
    let at = paths[start]!.spots[1];
    while (at !== paths[start]!.spots[0]) {
      const next = spots[at]!.paths.find((id) => left.has(id))!;
      left.delete(next);
      walk.push(next);
      at = paths[next]!.spots.find((spot) => spot !== at)!;
    }
    walks.push(walk);
  }
  return walks.sort((a, b) => b.length - a.length);
}
