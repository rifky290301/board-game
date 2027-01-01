/**
 * Bots buy ingredients and cook. They never barter, play action cards or use the powers that
 * need a decision, but they do block what others do to them.
 */
import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import type { Chef } from "../data/chefs";
import { COPIES, INGREDIENTS, MARKET_INFO, marketOf, MARKETS, stockOf, type Ingredient, type Market } from "../data/ingredients";
import { getRecipe, RECIPE_KINDS, RECIPES, type Recipe, type RecipeKind } from "../data/recipes";
import { UPGRADE_PRICES, type Upgrade } from "../data/restaurants";
import { bestUse, boosterOf } from "../engine/dish";
import { dishPoints } from "../engine/kitchen";
import {
  canVisit,
  DUMP_PRICE,
  hasPerk,
  hasRats,
  heldFor,
  ingredientPrice,
  isDisplayBlocked,
  REOPEN_PRICE,
  upgradePrice,
  WINNING_POINTS,
} from "../engine/table";
import type { Action, Answer, Dish, GameView, Place, PublicPlayer } from "../types";

interface Style {
  /** How much chance there is in where it goes. */
  noise: number;
  /** How much each missing ingredient takes off the value of a recipe. */
  patience: number;
  /** What it pays above the market price for each point that an ingredient is worth. */
  eagerness: number;
  /** The points that 100 should bring at least. */
  thrift: number;
  /** How much it cares about ingredients for recipes that it does not have yet. */
  foresight: number;
  upgrades: readonly Upgrade[];
}

const STYLES: Record<BotLevel, Style> = {
  easy: { noise: 4, patience: 0.5, eagerness: 0, thrift: 0.2, foresight: 0, upgrades: [] },
  medium: { noise: 2, patience: 0.5, eagerness: 60, thrift: 0.1, foresight: 0.5, upgrades: [] },
  hard: { noise: 0, patience: 0.5, eagerness: 200, thrift: 0.1, foresight: 0.5, upgrades: ["ads"] },
};

export function chooseBotAction(view: GameView, level: BotLevel, rng: Rng): Action {
  const style = STYLES[level];
  const { choice } = view.you;
  if (choice) return { type: "choose", id: choice.id, answer: answerChoice(view, style, rng) };
  switch (view.phase) {
    case "chefs":
    case "finished":
      return { type: "done" };
    case "plan":
      return planDay(view, style, rng);
    case "powers": {
      const { place, roadblocked } = view.players[view.you.index]!.today;
      return place || roadblocked ? { type: "done" } : planDay(view, style, rng);
    }
    case "auction":
      return bidOrFold(view, style);
    case "shop":
      return shop(view, style);
    case "cook":
      return cookBest(view, style);
  }
}

// ---------------------------------------------------------------- what things are worth

/** How many points' worth of dishes an ingredient can end up in, for recipes that may still come. */
const USEFULNESS = new Map(
  INGREDIENTS.map((item) => {
    const uses = RECIPES.filter((recipe) => recipe.ingredients.includes(item)).length;
    return [item, (uses / RECIPES.length) * (MARKET_INFO[marketOf(item)].price / 100)];
  }),
);

/** The points that a pantry is on its way to. */
function worth(me: PublicPlayer, pantry: Ingredient[], style: Style): number {
  let total = 0;
  for (const kind of RECIPE_KINDS) {
    const id = me.recipes[kind];
    if (!id) continue;
    const recipe = getRecipe(id);
    const { missing } = bestUse({ chef: me.chef, pantry }, recipe);
    const points = recipe.points + (recipe.cuisine === me.cuisine ? 1 : 0);
    total += points * style.patience ** missing.length;
    if (pantry.includes(boosterOf(recipe))) total += 0.6;
  }
  for (const item of new Set(pantry)) total += style.foresight * USEFULNESS.get(item)!;
  return total;
}

function gain(me: PublicPlayer, pantry: Ingredient[], item: Ingredient, style: Style): number {
  return worth(me, [...pantry, item], style) - worth(me, pantry, style);
}

/** How likely each ingredient is to come from the shelf, given everything that can be seen. */
function shelfOdds(view: GameView, market: Market): Map<Ingredient, number> {
  const { display, discard } = view.markets[market];
  const seen = [...display, ...discard, ...view.players.flatMap((p) => p.pantry)];
  const left = stockOf(market).map(
    (item) => [item, COPIES - seen.filter((other) => other === item).length] as const,
  );
  const total = left.reduce((sum, [, count]) => sum + count, 0);
  return new Map(left.map(([item, count]) => [item, total > 0 ? count / total : 0]));
}

interface Purchase {
  /** null for the shelf. */
  slot: number | null;
  /** The points it brings closer, minus what its price could have brought elsewhere. */
  profit: number;
  price: number;
}

/** The best thing to buy at a market with this pantry and this much money, if anything is worth it. */
function bestPurchase(
  view: GameView,
  market: Market,
  pantry: Ingredient[],
  money: number,
  style: Style,
  taken: ReadonlySet<number>,
): Purchase | null {
  const me = view.players[view.you.index]!;
  const options: Purchase[] = [];
  const profit = (value: number, price: number) => value - (style.thrift * price) / 100;
  const price = ingredientPrice(view, view.you.index, market, false);
  if (price <= money && !isDisplayBlocked(view, view.you.index, market)) {
    view.markets[market].display.forEach((item, slot) => {
      if (!item || taken.has(slot) || heldFor(view, view.you.index, market, slot) !== null) return;
      options.push({ slot, profit: profit(gain(me, pantry, item, style), price), price });
    });
  }
  const shelfPrice = ingredientPrice(view, view.you.index, market, true);
  if (!options.some((option) => option.profit > 0) && shelfPrice <= money && view.markets[market].shelfCount > 0) {
    let value = 0;
    for (const [item, odds] of shelfOdds(view, market)) value += odds * gain(me, pantry, item, style);
    options.push({ slot: null, profit: profit(value, shelfPrice), price: shelfPrice });
  }
  const [best] = options.sort((a, b) => b.profit - a.profit);
  return best && best.profit > 0 ? best : null;
}

// ---------------------------------------------------------------- phases

function planDay(view: GameView, style: Style, rng: Rng): Action {
  const me = view.players[view.you.index]!;
  let best: { place: Place; want: number | null; value: number } | null = null;
  const consider = (place: Place, want: number | null, value: number) => {
    const total = value + rng() * style.noise;
    if (place !== me.today.evictedFrom && (!best || total > best.value)) best = { place, want, value: total };
  };

  for (const market of MARKETS) {
    if (hasRats(view, view.you.index, market)) continue;
    const pantry = [...me.pantry];
    const taken = new Set<number>();
    let { money } = me;
    let value = 0;
    let want: number | null = null;
    // Goes through the shopping in advance. A card from the shelf can be anything, so it ends there.
    for (;;) {
      const purchase = bestPurchase(view, market, pantry, money, style, taken);
      if (!purchase) break;
      value += purchase.profit;
      if (purchase.slot === null) break;
      want ??= purchase.slot;
      taken.add(purchase.slot);
      pantry.push(view.markets[market].display[purchase.slot]!);
      money -= purchase.price;
    }
    consider(market, want, value);
  }
  consider("supplier", null, supplierValue(view, me, style));

  const { place, want } = best!;
  return { type: "go", place, want };
}

function supplierValue(view: GameView, me: PublicPlayer, style: Style): number {
  const bags = Math.min(me.garbage, Math.floor(me.money / DUMP_PRICE));
  const upgrade = nextUpgrade(view, me, me.money - bags * DUMP_PRICE, style);
  const coffee = me.pantry.includes("luwakCoffee") ? 1.5 : 0;
  // Garbage only matters once there is a dish that it takes points from.
  return bags * 0.9 + (upgrade ? 1.8 : 0) + coffee;
}

function nextUpgrade(view: GameView, me: PublicPlayer, money: number, style: Style): Upgrade | null {
  // Close to the end there is no time left to earn it back.
  const leader = Math.max(...view.players.map(({ points }) => points));
  if (leader >= WINNING_POINTS * 0.6) return null;
  const wanted = style.upgrades.find((upgrade) => !me.upgrades.includes(upgrade));
  if (!wanted) return null;
  const price =
    me.today.place === "supplier" ? upgradePrice(view, view.you.index, wanted) : UPGRADE_PRICES[wanted];
  return price <= money ? wanted : null;
}

function bidOrFold(view: GameView, style: Style): Action {
  const { index } = view.you;
  const me = view.players[index]!;
  const auction = view.auctions.find(({ bidders }) => bidders.includes(index))!;
  const { price } = MARKET_INFO[auction.market];
  const value = gain(me, me.pantry, auction.ingredient, style);
  const limit = Math.min(me.money, price + Math.floor((value * style.eagerness) / 100) * 100);
  const next = auction.high ? auction.high.money + 100 : price;
  return next <= limit ? { type: "bid", money: next, garbage: 0 } : { type: "fold" };
}

function shop(view: GameView, style: Style): Action {
  const { index } = view.you;
  const me = view.players[index]!;
  const offer = view.offers.find(({ to }) => to === index);
  if (offer) return { type: "withdraw", offerId: offer.id };

  if (me.today.place === "supplier") {
    if (me.pantry.includes("luwakCoffee")) return { type: "sellCoffee" };
    const bags = Math.min(me.garbage, Math.floor(me.money / DUMP_PRICE));
    if (bags > 0) return { type: "dump", count: bags };
    const upgrade = nextUpgrade(view, me, me.money, style);
    return upgrade ? { type: "buyUpgrade", upgrade } : { type: "done" };
  }

  for (const market of MARKETS) {
    if (!canVisit(view, index, market) || hasRats(view, index, market)) continue;
    const purchase = bestPurchase(view, market, me.pantry, me.money, style, new Set());
    if (!purchase) continue;
    const { slot } = purchase;
    return slot === null ? { type: "buyShelf", market } : { type: "buy", market, slot };
  }
  if (hasPerk(me, "dumpAnywhere") && me.garbage > 0 && me.money >= 2 * DUMP_PRICE) {
    return { type: "dump", count: 1 };
  }
  return { type: "done" };
}

function cookBest(view: GameView, style: Style): Action {
  const me = view.players[view.you.index]!;
  const dishes = RECIPE_KINDS.flatMap((kind) => {
    const dish = me.today.cooked.includes(kind) ? null : dishFor(me, kind);
    return dish ? [{ dish, points: dishPoints(me, kind, dish), recipe: getRecipe(me.recipes[kind]!) }] : [];
  }).sort((a, b) => b.points - a.points);
  const [best] = dishes;
  // With too much garbage it is better to get rid of that first.
  const worthIt = best && (best.points >= best.recipe.points / 2 || me.points + best.points >= WINNING_POINTS);
  if (!worthIt || (style.noise === 0 && best.points === 0)) return { type: "done" };
  if (me.today.closedBy !== null) return me.money >= REOPEN_PRICE ? { type: "reopen" } : { type: "done" };
  return { type: "cook", dish: best.dish };
}

function dishFor(me: PublicPlayer, kind: RecipeKind): Dish | null {
  const id = me.recipes[kind];
  if (!id) return null;
  const recipe = getRecipe(id);
  const { use, missing } = bestUse(me, recipe);
  if (missing.length > 0) return null;
  const used = (use as Ingredient[][]).flat();
  const booster = boosterOf(recipe);
  const count = (list: Ingredient[]) => list.filter((item) => item === booster).length;
  const spare = used.filter((item) => marketOf(item) !== "mystery");
  return {
    kind,
    use: use as Ingredient[][],
    boost: count(me.pantry) > count(used),
    card: null,
    keep: hasPerk(me, "keepIngredient") ? mostExpensive(spare) : null,
    spoil: null,
  };
}

function mostExpensive(items: Ingredient[]): Ingredient | null {
  const price = (item: Ingredient) => MARKET_INFO[marketOf(item)].price;
  return [...items].sort((a, b) => price(b) - price(a))[0] ?? null;
}

// ---------------------------------------------------------------- choices

/** The chefs whose power works without a decision, so that it is not wasted on a bot. */
const EASY_CHEFS: readonly Chef[] = [
  "surcharge",
  "meatForVegetables",
  "vegetablesForMeat",
  "blockCounters",
  "butcher",
  "toll",
];

function answerChoice(view: GameView, style: Style, rng: Rng): Answer {
  const { choice, raid, index } = view.you;
  const me = view.players[index]!;
  const best = <T>(items: readonly T[], value: (item: T) => number) =>
    [...items].sort((a, b) => value(b) - value(a));

  switch (choice!.type) {
    case "chef": {
      // The noise is what makes some bots choose badly.
      const values = new Map(
        choice!.options.map((chef) => [chef, (EASY_CHEFS.includes(chef) ? 1 : 0) + rng() * (style.noise + 0.5)]),
      );
      return { type: "chef", chef: best(choice!.options, (chef) => values.get(chef)!)[0]! };
    }
    case "block":
      return { type: "block", play: true };
    case "discard": {
      const loss = (item: Ingredient) => {
        const rest = [...me.pantry];
        rest.splice(rest.indexOf(item), 1);
        return worth(me, me.pantry, style) - worth(me, rest, style);
      };
      return { type: "discard", ingredient: best(me.pantry, (item) => -loss(item))[0]! };
    }
    case "raid":
      return {
        type: "raid",
        ingredients: best(raid, (item) => gain(me, me.pantry, item, style)).slice(0, 2),
      };
    case "recipe": {
      const value = (recipe: Recipe) => {
        const { missing } = bestUse(me, recipe);
        const points = recipe.points + (recipe.cuisine === me.cuisine ? 1 : 0);
        return points * style.patience ** missing.length - recipe.garbage * 0.3;
      };
      return { type: "recipe", recipeId: best(choice!.options, (id) => value(getRecipe(id)))[0]! };
    }
    case "relief":
      return { type: "relief", take: me.garbage + me.freshGarbage >= 2 ? "garbage" : "money" };
    case "cards":
      return { type: "cards", keep: choice!.options.slice(0, choice!.keep) };
    case "shelves": {
      const full = MARKETS.filter((market) => view.markets[market].shelfCount > 0);
      const value = (market: Market) => {
        let total = rng() * 0.01;
        for (const [item, odds] of shelfOdds(view, market)) total += odds * gain(me, me.pantry, item, style);
        return total;
      };
      const values = new Map(full.map((market) => [market, value(market)]));
      return {
        type: "shelves",
        markets: best(full, (market) => values.get(market)!).slice(0, choice!.count),
      };
    }
  }
}
