import { COAST, PATHS, SPOTS, TILES } from "@kj/game/island";

/** The length of one side of a tile on the map. */
export const SIDE = 100;
const MARGIN = 135;

interface Point {
  x: number;
  y: number;
}

const left = Math.min(...SPOTS.map(({ x }) => x));
const top = Math.min(...SPOTS.map(({ y }) => y));
const round = (value: number) => Math.round(value * 10) / 10;
const place = ({ x, y }: Point): Point => ({
  x: round((x - left) * SIDE + MARGIN),
  y: round((y - top) * SIDE + MARGIN),
});

/** Where everything is on the map. */
export const SPOT_POINTS = SPOTS.map(place);
export const TILE_POINTS = TILES.map(place);
export const MAP_WIDTH = Math.max(...SPOT_POINTS.map(({ x }) => x)) + MARGIN;
export const MAP_HEIGHT = Math.max(...SPOT_POINTS.map(({ y }) => y)) + MARGIN;

/** A tile around the point 0,0. */
export const TILE_SHAPE = `M${TILES[0]!.spots
  .map((spot) => `${round(SPOT_POINTS[spot]!.x - TILE_POINTS[0]!.x)} ${round(SPOT_POINTS[spot]!.y - TILE_POINTS[0]!.y)}`)
  .join("L")}Z`;

export function pathEnds(path: number): [Point, Point] {
  const [a, b] = PATHS[path]!.spots;
  return [SPOT_POINTS[a]!, SPOT_POINTS[b]!];
}

/** A part of a path, without the ends where the villages are. */
export function pathLine(path: number, gap: number): string {
  const [a, b] = pathEnds(path);
  const at = (part: number) => `${round(a.x + (b.x - a.x) * part)} ${round(a.y + (b.y - a.y) * part)}`;
  return `M${at(gap / SIDE)}L${at(1 - gap / SIDE)}`;
}

/** The outline of the whole island. */
export const COAST_LINE = `M${COAST.map((path, i) => {
  const next = PATHS[COAST[(i + 1) % COAST.length]!]!.spots;
  const corner = PATHS[path]!.spots.find((spot) => next.includes(spot))!;
  return `${SPOT_POINTS[corner]!.x} ${SPOT_POINTS[corner]!.y}`;
}).join("L")}Z`;

/** A point in the sea, straight out from a path on the coast. */
export function offshore(path: number, distance: number): Point {
  const [a, b] = pathEnds(path);
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const inland = TILE_POINTS[PATHS[path]!.tiles[0]!]!;
  const length = Math.hypot(middle.x - inland.x, middle.y - inland.y);
  return {
    x: round(middle.x + ((middle.x - inland.x) / length) * distance),
    y: round(middle.y + ((middle.y - inland.y) / length) * distance),
  };
}
