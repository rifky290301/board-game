import { canPay } from "./cards";
import { COSTS, total } from "./goods";
import { PATHS, SPOTS, TILES } from "./map";
import { BONUSES, type Bonus, type Goods, type Piece, type Resource, type Table } from "./types";

/** How many of each everyone can build. */
export const PIECE_LIMITS: Record<Piece, number> = { road: 14, village: 5, town: 4 };
const MARKET_RATE = 4;
const HARBOUR_RATE = 3;
const SPECIAL_RATE = 2;

/** Why something cannot be built there, apart from the price. */
export type PlaceError = "spotTaken" | "tooClose" | "noRoadThere" | "pathTaken" | "notYourVillage" | "noPiecesLeft";

export function countPieces({ buildings, roads }: Table, player: number): Record<Piece, number> {
  const own = buildings.filter((building) => building?.player === player);
  const towns = own.filter((building) => building!.town).length;
  return { road: roads.filter((owner) => owner === player).length, village: own.length - towns, town: towns };
}

export function pointsOf(table: Table, player: number): number {
  const { village, town } = countPieces(table, player);
  return village + 2 * town + bonusesOf(table, player).length;
}

export function bonusesOf({ bonuses }: Table, player: number): Bonus[] {
  return BONUSES.filter((bonus) => bonuses[bonus] === player);
}

/** Villages need some space: no two of them lie next to each other. */
export function spotError({ buildings }: Table, spot: number): PlaceError | null {
  if (buildings[spot]) return "spotTaken";
  return SPOTS[spot]!.neighbours.some((next) => buildings[next]) ? "tooClose" : null;
}

export function placeError(table: Table, player: number, piece: Piece, at: number): PlaceError | null {
  if (countPieces(table, player)[piece] >= PIECE_LIMITS[piece]) return "noPiecesLeft";
  const { buildings, roads } = table;
  const hasRoad = (spot: number) => SPOTS[spot]!.paths.some((path) => roads[path] === player);
  switch (piece) {
    case "road": {
      if (roads[at] !== null) return "pathTaken";
      // A village of someone else blocks the way.
      const connected = PATHS[at]!.spots.some((spot) => {
        const building = buildings[spot];
        return building ? building.player === player : hasRoad(spot);
      });
      return connected ? null : "noRoadThere";
    }
    case "village":
      return spotError(table, at) ?? (hasRoad(at) ? null : "noRoadThere");
    case "town": {
      const building = buildings[at];
      return building?.player === player && !building.town ? null : "notYourVillage";
    }
  }
}

/** Where a player can build this, whether or not they can pay for it. */
export function placesFor(table: Table, player: number, piece: Piece): number[] {
  const places = piece === "road" ? PATHS : SPOTS;
  return places.flatMap(({ id }) => (placeError(table, player, piece, id) ? [] : [id]));
}

export function canAfford(hand: Goods, piece: Piece, helping = false): boolean {
  return canPay(hand, COSTS[piece], helping);
}

/** Where the first villages can go. */
export function openSpots(table: Table): number[] {
  return SPOTS.flatMap(({ id }) => (spotError(table, id) ? [] : [id]));
}

/** How many of this a player pays for one of something else. */
export function marketRate({ land, buildings, wind, current }: Table, player: number, resource: Resource): number {
  if (wind && current === player) return SPECIAL_RATE;
  const own = land.harbours.filter(({ path }) =>
    PATHS[path]!.spots.some((spot) => buildings[spot]?.player === player),
  );
  if (own.some((harbour) => harbour.resource === resource)) return SPECIAL_RATE;
  return own.some((harbour) => harbour.resource === null) ? HARBOUR_RATE : MARKET_RATE;
}

/** Who the boars can take something from on this tile. */
export function victimsAt({ buildings }: Table, tile: number, player: number, handSizes: number[]): number[] {
  const owners = TILES[tile]!.spots.flatMap((spot) => buildings[spot]?.player ?? []);
  return [...new Set(owners)].filter((owner) => owner !== player && handSizes[owner]! > 0);
}

export function isValidDeal(give: Goods, take: Goods): boolean {
  const both = (Object.keys(give) as Resource[]).some((resource) => give[resource] > 0 && take[resource] > 0);
  return !both && total(give) > 0 && total(take) > 0;
}
