/** What the screens want to know about a game, on top of the rules in `@kj/game/restaurant`. */
import {
  bestUse,
  cardPrice,
  couldCook,
  getRecipe,
  MARKETS,
  marketOf,
  powerTargets,
  RECIPE_KINDS,
  type GameView,
  type Ingredient,
  type PlayerView,
  type Recipe,
  type RecipeKind,
} from "@kj/game/restaurant";

export interface Order {
  kind: RecipeKind;
  recipe: Recipe;
  /** For each ingredient of the recipe, whether something in the pantry can be used for it. */
  ready: boolean[];
  missing: Ingredient[];
}

/** The recipes of a player, and how far along they are. One that is being chosen is left out. */
export function ordersOf(player: PlayerView): Order[] {
  return RECIPE_KINDS.flatMap((kind) => {
    const id = player.recipes[kind];
    if (!id) return [];
    const recipe = getRecipe(id);
    const { use, missing } = bestUse(player, recipe);
    return [{ kind, recipe, ready: use.map((cards) => cards !== null), missing }];
  });
}

/** Which of these recipes still need an ingredient. */
export function wantedFor(orders: Order[], item: Ingredient): RecipeKind[] {
  return orders.filter(({ missing }) => missing.includes(item)).map(({ kind }) => kind);
}

/** Which of these recipes an ingredient in the pantry is for. */
export function usedFor(orders: Order[], item: Ingredient): RecipeKind[] {
  return orders.filter(({ recipe }) => recipe.ingredients.includes(item)).map(({ kind }) => kind);
}

/** Whether a chef was sent away from a market and has to go somewhere else. */
export function isAway(view: GameView, player: number): boolean {
  const { place, roadblocked } = view.players[player]!.today;
  return view.phase === "powers" && place === null && !roadblocked;
}

/** Whether the others have to wait for this player, as far as we can know. */
export function isAwaited(view: GameView, index: number): boolean {
  const player = view.players[index]!;
  const { ready, roadblocked } = player.today;
  if (player.choosing) return true;
  switch (view.phase) {
    case "chefs":
    case "finished":
      return false;
    case "plan":
      return !player.planned && !roadblocked;
    case "powers":
      return isAway(view, index) || (!ready && powerTargets(view, index).length > 0);
    case "auction":
      return view.auctions.some(
        ({ bidders, high }) => bidders.includes(index) && high?.player !== index,
      );
    case "shop":
      return !ready || view.offers.some(({ to }) => to === index);
    case "cook":
      return !ready && couldCook(player, index === view.you.index && view.you.cards.includes("vegan"));
  }
}

/** Whether the power of your chef can be used right now. */
export function canUsePower(view: GameView): boolean {
  const { index } = view.you;
  const me = view.players[index]!;
  if (me.today.powerUsed) return false;
  switch (me.chef) {
    case "shelfAnywhere":
      return view.phase === "shop";
    case "blackMarket":
      return view.phase === "shop" && me.money >= cardPrice(view, index);
    default:
      return powerTargets(view, index).length > 0;
  }
}

/** The same ingredients together, in the order of the markets. */
export function grouped(pantry: readonly Ingredient[]): { item: Ingredient; count: number }[] {
  const counts = new Map<Ingredient, number>();
  for (const item of pantry) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts]
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => MARKETS.indexOf(marketOf(a.item)) - MARKETS.indexOf(marketOf(b.item)) || a.item.localeCompare(b.item));
}
