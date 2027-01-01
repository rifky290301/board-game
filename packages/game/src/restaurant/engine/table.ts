/** Rules that only look at the public part of the game, so that screens and bots can use them too. */
import { MARKET_INFO, marketOf, type Ingredient, type Market } from "../data/ingredients";
import { getRecipe, RECIPE_KINDS } from "../data/recipes";
import { RESTAURANTS, UPGRADE_PRICES, type Perk, type Upgrade } from "../data/restaurants";
import type { Place, PublicPlayer, Table } from "../types";
import { bestUse } from "./dish";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const WINNING_POINTS = 20;
export const DAILY_INCOME = 300;
export const CARD_PRICE = 300;
export const DUMP_PRICE = 100;
export const COFFEE_PRICE = 500;
export const REOPEN_PRICE = 500;
export const RATS_PRICE = 500;
export const SWAP_PRICE = 100;
export const REQUISITION_PRICE = 100;
export const MAX_OFFERS = 3;
export const BOOK_CHOICES = 4;
/** How many chefs everyone can choose from. There are enough for a full table. */
export const CHEF_OPTIONS = 2;

export function hasPerk(player: PublicPlayer, perk: Perk): boolean {
  return RESTAURANTS[player.cuisine].levels
    .slice(0, player.level)
    .some((bonus) => bonus.type === "perk" && bonus.perk === perk);
}

export function incomeOf(player: PublicPlayer): number {
  const raises = player.upgrades.filter((u) => u === "ads" || u === "celebrity").length;
  return DAILY_INCOME + raises * 100;
}

/** The mystery market is neutral: most powers do nothing there. */
function paysSurcharge(table: Table, player: number, at: Place): boolean {
  return (
    at !== "mystery" &&
    table.players[player]!.today.place === at &&
    table.players.some((p, i) => i !== player && p.chef === "surcharge" && p.today.place === at)
  );
}

function finalPrice(table: Table, player: number, price: number, at: Place): number {
  const full = paysSurcharge(table, player, at) ? price + 100 : price;
  return table.players[player]!.today.discount ? Math.ceil(full / 200) * 100 : full;
}

const CHEAP_SHELVES: Partial<Record<Market, Perk>> = {
  prepared: "cheapPrepared",
  meat: "cheapMeat",
  mystery: "cheapMystery",
};

export function ingredientPrice(table: Table, player: number, market: Market, shelf: boolean): number {
  const cheap = CHEAP_SHELVES[market];
  const reduced = shelf && cheap && hasPerk(table.players[player]!, cheap);
  return finalPrice(table, player, MARKET_INFO[market].price - (reduced ? 100 : 0), market);
}

export function upgradePrice(table: Table, player: number, upgrade: Upgrade): number {
  return finalPrice(table, player, UPGRADE_PRICES[upgrade], "supplier");
}

export function cardPrice(table: Table, player: number): number {
  return finalPrice(table, player, CARD_PRICE, "supplier");
}

/** Whether rats keep this player from buying at a market. */
export function hasRats(table: Table, player: number, market: Market): boolean {
  const rats = table.rats[market];
  return rats !== undefined && rats.owner !== player;
}

export function canVisit(table: Table, player: number, market: Market): boolean {
  const { place, spree, roadblocked } = table.players[player]!.today;
  return !roadblocked && (place === market || spree);
}

/** Whether a chef who is here keeps the display for themselves. */
export function isDisplayBlocked(table: Table, player: number, market: Market): boolean {
  return (
    market !== "mystery" &&
    table.players.some((p, i) => i !== player && p.chef === "blockCounters" && p.today.place === market)
  );
}

/** Who a slot on display is held for, if it is someone else. */
export function heldFor(table: Table, player: number, market: Market, slot: number): number | null {
  const holder = table.players.findIndex(
    ({ today }, i) => i !== player && today.place === market && today.want === slot,
  );
  return holder < 0 ? null : holder;
}

/** Who a chef can use their power on right now. Empty for powers without a target. */
export function powerTargets(table: Table, player: number): number[] {
  const me = table.players[player]!;
  const { place } = me.today;
  if (me.today.powerUsed) return [];
  const others = table.players.flatMap((p, i) => (i === player ? [] : [{ i, p }]));
  const rested = others.filter(({ i }) => {
    const last = me.lastTarget;
    return !last || last.player !== i || last.day < table.day - 1;
  });
  switch (me.chef) {
    case "evict":
      if (table.phase !== "powers" || !place || place === "supplier" || place === "mystery") return [];
      return others.filter(({ p }) => p.today.place === place).map(({ i }) => i);
    case "swap":
      if (table.phase !== "powers" || !place || me.money < SWAP_PRICE) return [];
      return rested
        .filter(({ p }) => p.today.place && p.today.place !== place && p.today.place !== "mystery")
        .map(({ i }) => i);
    case "giveGarbage":
      if (table.phase !== "plan" || me.garbage === 0) return [];
      return rested.map(({ i }) => i);
    case "requisition":
      if (table.phase !== "shop" || me.money < REQUISITION_PRICE) return [];
      return others.filter(({ p }) => p.pantry.some((item) => isSpare(p, item))).map(({ i }) => i);
    default:
      return [];
  }
}

/** Whether an ingredient is in neither recipe of its owner. Mystery ingredients never count. */
export function isSpare(owner: PublicPlayer, ingredient: Ingredient): boolean {
  if (marketOf(ingredient) === "mystery") return false;
  return RECIPE_KINDS.every((kind) => {
    const id = owner.recipes[kind];
    return !id || !getRecipe(id).ingredients.includes(ingredient);
  });
}

export function dishesPerDay(player: PublicPlayer): number {
  return player.upgrades.includes("cooktop") ? 2 : 1;
}

/** Whether there is anything this player could still cook today. */
export function couldCook(player: PublicPlayer, vegan: boolean): boolean {
  const { closedBy, cooked, cardPlayed } = player.today;
  if (closedBy !== null && player.money < REOPEN_PRICE) return false;
  if (cooked.length >= dishesPerDay(player)) return false;
  return RECIPE_KINDS.some((kind) => {
    const id = player.recipes[kind];
    if (!id || cooked.includes(kind)) return false;
    return bestUse(player, getRecipe(id), vegan && !cardPlayed).missing.length === 0;
  });
}
