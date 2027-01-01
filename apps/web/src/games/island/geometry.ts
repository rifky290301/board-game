import { MAPS, type IslandMap, type MapId } from "@kj/game/island";

/** The length of one side of a tile on the map. */
export const SIDE = 100;
const MARGIN = 135;
/** How far a harbour sign floats from the coast. */
const OFFSHORE = 66;

export interface Point {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A tile around the point 0,0. */
export const TILE_SHAPE = `M${[0, 60, 120, 180, 240, 300]
  .map((angle) => (angle * Math.PI) / 180)
  .map((angle) => `${round(Math.cos(angle) * SIDE)} ${round(Math.sin(angle) * SIDE)}`)
  .join("L")}Z`;

/** Where everything is on the map of one island. */
export interface Geometry {
  width: number;
  height: number;
  spots: Point[];
  tiles: Point[];
  /** The outline of the island, and of the water in the middle when there is any. */
  coast: string;
  /** The two ends of a path, where the villages are. */
  ends(path: number): [Point, Point];
  /** A part of a path, without its ends. */
  line(path: number, gap: number): string;
  /** A point in the sea, straight out from a path on the coast. */
  sign(path: number): Point;
  /** Whether nothing of the island is this near. */
  isSea(at: Point, room: number): boolean;
}

function measure(map: IslandMap): Geometry {
  const left = Math.min(...map.spots.map(({ x }) => x));
  const top = Math.min(...map.spots.map(({ y }) => y));
  const place = ({ x, y }: Point): Point => ({
    x: round((x - left) * SIDE + MARGIN),
    y: round((y - top) * SIDE + MARGIN),
  });
  const spots = map.spots.map(place);
  const tiles = map.tiles.map(place);

  const shore = (walk: number[]) =>
    `M${walk
      .map((path, i) => {
        const next = map.paths[walk[(i + 1) % walk.length]!]!.spots;
        const corner = map.paths[path]!.spots.find((spot) => next.includes(spot))!;
        return `${spots[corner]!.x} ${spots[corner]!.y}`;
      })
      .join("L")}Z`;
  const ends = (path: number): [Point, Point] => {
    const [a, b] = map.paths[path]!.spots;
    return [spots[a]!, spots[b]!];
  };
  const sign = (path: number): Point => {
    const [a, b] = ends(path);
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const inland = tiles[map.paths[path]!.tiles[0]!]!;
    const length = Math.hypot(middle.x - inland.x, middle.y - inland.y);
    return {
      x: round(middle.x + ((middle.x - inland.x) / length) * OFFSHORE),
      y: round(middle.y + ((middle.y - inland.y) / length) * OFFSHORE),
    };
  };
  const signs = map.harbourPaths.map(sign);

  return {
    width: Math.max(...spots.map(({ x }) => x)) + MARGIN,
    height: Math.max(...spots.map(({ y }) => y)) + MARGIN,
    spots,
    tiles,
    coast: [map.coast, map.lagoon].filter((walk) => walk.length > 0).map(shore).join(""),
    ends,
    line(path, gap) {
      const [a, b] = ends(path);
      const at = (part: number) => `${round(a.x + (b.x - a.x) * part)} ${round(a.y + (b.y - a.y) * part)}`;
      return `M${at(gap / SIDE)}L${at(1 - gap / SIDE)}`;
    },
    sign,
    isSea: (at, room) =>
      tiles.every((tile) => Math.hypot(at.x - tile.x, at.y - tile.y) > SIDE + room) &&
      // The signs are about 50 wide and 35 high to each side.
      signs.every((each) => Math.abs(at.x - each.x) > 50 + room || Math.abs(at.y - each.y) > 35 + room),
  };
}

const MEASURED = Object.fromEntries(Object.entries(MAPS).map(([id, map]) => [id, measure(map)])) as Record<MapId, Geometry>;

export function geometryOf(map: MapId): Geometry {
  return MEASURED[map];
}
