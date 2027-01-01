import { covers, goods, minus, total } from "./goods";
import { mapOf } from "./map";
import { RESOURCES, type Card, type Goods, type Table } from "./types";

export const CARD_PRICES: Record<Card, Goods> = {
  eastWind: goods({ rice: 1, buffalo: 1 }),
  teamwork: goods({ rice: 2 }),
  boarTamer: goods({ teak: 1, rice: 1 }),
  rains: goods({ buffalo: 1, iron: 1 }),
  nightWatch: goods({ teak: 1, brick: 1 }),
  barn: goods({ teak: 2, brick: 1 }),
};

/** How many of each there are. */
export const CARD_COUNTS: Record<Card, number> = {
  eastWind: 3,
  teamwork: 3,
  boarTamer: 3,
  rains: 3,
  nightWatch: 3,
  barn: 2,
};

/** These work by themselves from the moment you buy them. All others wait in your hand. */
export function isPlaced(card: Card): boolean {
  return card === "nightWatch" || card === "barn";
}

/** How many cards lie open at the village hall. */
export const OPEN_CARDS = 3;
export const MOST_CARDS = 2;
/** How many goods the neighbours pay for. */
export const HELP = 2;
/** With how many harbours or deals a bonus point starts to count. */
export const BONUS_FROM = 2;

const SAFE_GOODS = 8;
const SAFE_WITH_BARN = 12;

/** Whoever holds more goods than this when a 7 is rolled loses half of them. */
export function safeGoods({ placed }: Table, player: number): number {
  return placed[player]!.includes("barn") ? SAFE_WITH_BARN : SAFE_GOODS;
}

export function harboursOf(table: Table, player: number): number {
  const { land, buildings } = table;
  const { paths } = mapOf(table);
  return land.harbours.filter(({ path }) => paths[path]!.spots.some((spot) => buildings[spot]?.player === player)).length;
}

/** What everyone gets when this tile yields. */
export function yieldOf(table: Table, tile: number): Goods[] {
  const { land, buildings, boars, placed } = table;
  const harvest = placed.map(() => goods());
  const terrain = land.terrain[tile]!;
  if (terrain === "volcano" || tile === boars) return harvest;
  for (const spot of mapOf(table).tiles[tile]!.spots) {
    const building = buildings[spot];
    if (building) harvest[building.player]![terrain] += building.town ? 2 : 1;
  }
  return harvest;
}

/** The tiles where a player can call the rain: next to their own places, and without boars. */
export function rainTiles(table: Table, player: number): number[] {
  const { spots, tiles } = mapOf(table);
  const near = spots.filter(({ id }) => table.buildings[id]?.player === player).flatMap((spot) => spot.tiles);
  return tiles.flatMap(({ id }) => (near.includes(id) && total(yieldOf(table, id)[player]!) > 0 ? [id] : []));
}

/** What the neighbours best pay for: first what is missing, and then what would run out. */
export function suggestHelp(hand: Goods, price: Goods): Goods {
  const help = goods();
  for (let i = 0; i < Math.min(HELP, total(price)); i++) {
    const short = (resource: (typeof RESOURCES)[number]) => price[resource] - help[resource] - hand[resource];
    const left = RESOURCES.filter((resource) => price[resource] > help[resource]);
    help[left.reduce((a, b) => (short(b) > short(a) ? b : a))]++;
  }
  return help;
}

export function canPay(hand: Goods, price: Goods, helping: boolean): boolean {
  return covers(hand, helping ? minus(price, suggestHelp(hand, price)) : price);
}
