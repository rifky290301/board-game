/** Cooking, and the bonuses that come with it. */
import { shuffle, type Rng } from "../../core/rng";
import type { ActionCard } from "../data/cards";
import { marketOf, MARKETS } from "../data/ingredients";
import { getRecipe, type RecipeKind } from "../data/recipes";
import { LEVELS, RESTAURANTS, type Bonus } from "../data/restaurants";
import type { Answer, Choice, Dish, GameState, PlayerState, PublicPlayer } from "../types";
import { boosterOf, covers } from "./dish";
import { RuleError } from "./error";
import {
  addChoice,
  discardCard,
  discardIngredient,
  draw,
  hasAll,
  log,
  otherPlayer,
  removeGarbage,
  takeFromShelf,
  takeOut,
} from "./state";
import { aim, answerBlock } from "./strikes";
import { BOOK_CHOICES, dishesPerDay, hasPerk } from "./table";

/** What a dish is worth. Garbage can take away the points of the recipe, but not the extras. */
export function dishPoints(
  player: PublicPlayer,
  kind: RecipeKind,
  { boost, card }: Pick<Dish, "boost" | "card">,
): number {
  const recipe = getRecipe(player.recipes[kind]!);
  const extras = [
    recipe.cuisine === player.cuisine,
    hasPerk(player, kind === "basic" ? "basicPoint" : "gourmetPoint"),
    boost,
    card === "review",
  ];
  return Math.max(0, recipe.points - player.garbage) + extras.filter(Boolean).length;
}

export function cook(state: GameState, player: number, dish: Dish, rng: Rng) {
  const me = state.players[player]!;
  const { kind, use, boost, card, keep, spoil } = dish;
  const { today } = me;
  if (today.closedBy !== null) throw new RuleError("restaurantClosed");
  if (today.cooked.includes(kind) || today.cooked.length >= dishesPerDay(me)) {
    throw new RuleError("alreadyCooked");
  }
  const recipe = getRecipe(me.recipes[kind]!);
  if (card) {
    if (today.cardPlayed) throw new RuleError("oneCardPerDay");
    discardCard(state, me, card);
    today.cardPlayed = true;
    log(state, { type: "card", player, card });
  }

  const used = use.flat();
  const booster = boosterOf(recipe);
  const fits =
    use.length === recipe.ingredients.length &&
    recipe.ingredients.every((need, i) => covers(me.chef, need, use[i]!, card === "vegan"));
  if (!fits || !hasAll(me.pantry, boost ? [...used, booster] : used)) {
    throw new RuleError("wrongIngredients");
  }
  if (keep && (!hasPerk(me, "keepIngredient") || !used.includes(keep) || marketOf(keep) === "mystery")) {
    throw new RuleError("wrongIngredients");
  }
  if (spoil) {
    const { pantry } = otherPlayer(state, player, spoil.target);
    const instead = use.some((cards) => cards.length === 2);
    if (!instead || marketOf(spoil.ingredient) !== "meat" || !pantry.includes(spoil.ingredient)) {
      throw new RuleError("invalidTarget");
    }
  }

  const points = dishPoints(me, kind, dish);
  for (const item of boost ? [...used, booster] : used) {
    takeOut(me.pantry, item);
    discardIngredient(state, item);
  }
  if (keep) {
    takeOut(state.markets[marketOf(keep)].discard, keep);
    me.pantry.push(keep);
  }

  // Tempeh leaves less garbage, but only where it takes the place of meat.
  const tempeh = use.filter(
    ([item], i) => item === "tempeh" && recipe.ingredients[i] !== "tempeh",
  ).length;
  const garbage = Math.max(0, recipe.garbage - tempeh - (hasPerk(me, "lessGarbage") ? 1 : 0));
  me.freshGarbage += garbage;
  me.points += points;
  me.cooked.push({ recipeId: recipe.id, points });
  today.cooked.push(kind);
  if (me.chef === "meatForVegetables" && used.filter((item) => marketOf(item) === "meat").length >= 2) {
    me.money += 200;
  }
  if (hasPerk(me, "dishMoney")) me.money += 100;
  log(state, { type: "cook", player, recipeId: recipe.id, points, garbage });

  state.recipes[kind].discard.push(recipe.id);
  drawRecipe(state, me, kind, rng);
  if (spoil) aim(state, player, spoil.target, { type: "spoil", ingredient: spoil.ingredient }, rng);
  levelUp(state, player, rng);
}

function drawRecipe(state: GameState, me: PlayerState, kind: RecipeKind, rng: Rng) {
  const hasBook = me.upgrades.includes(kind === "basic" ? "basicBook" : "gourmetBook");
  const options = draw(state.recipes[kind], hasBook ? BOOK_CHOICES : 1, rng);
  me.recipes[kind] = options.length === 1 ? options[0]! : null;
  if (options.length > 1) addChoice(state, me, { type: "recipe", kind, options });
}

// ---------------------------------------------------------------- bonuses

/** Every bonus is given once, even to a restaurant that loses points and earns them again. */
function levelUp(state: GameState, player: number, rng: Rng) {
  const me = state.players[player]!;
  while (me.level < LEVELS.length && me.points >= LEVELS[me.level]!) {
    const bonus = RESTAURANTS[me.cuisine].levels[me.level]!;
    me.level++;
    log(state, { type: "level", player, level: me.level });
    grant(state, me, bonus, rng);
  }
}

function grant(state: GameState, me: PlayerState, bonus: Bonus, rng: Rng) {
  switch (bonus.type) {
    case "money":
      me.money += bonus.amount;
      break;
    case "relief":
      if (me.garbage + me.freshGarbage === 0) me.money += bonus.money;
      else addChoice(state, me, { type: "relief", money: bonus.money });
      break;
    case "upgrade":
      if (me.upgrades.includes(bonus.upgrade)) me.money += bonus.instead;
      else me.upgrades.push(bonus.upgrade);
      break;
    case "cards": {
      const options = draw(state.cards, bonus.draw, rng);
      if (options.length > bonus.keep) addChoice(state, me, { type: "cards", options, keep: bonus.keep });
      else me.cards.push(...options);
      break;
    }
    case "shelves":
      addChoice(state, me, { type: "shelves", count: bonus.count });
      break;
    case "perk":
      break;
  }
}

// ---------------------------------------------------------------- choices

/** Drops choices that have become pointless. The rest of the game waits for the others. */
export function settleChoices(state: GameState, rng: Rng) {
  for (let changed = true; changed; ) {
    changed = false;
    state.players.forEach((me, player) => {
      const [choice] = me.choices;
      if (!choice) return;
      const pointless =
        (choice.type === "block" && !me.cards.includes("block")) ||
        (choice.type === "discard" && me.pantry.length === 0) ||
        (choice.type === "raid" && state.markets[choice.market].draw.length === 0) ||
        (choice.type === "shelves" && fullShelves(state) === 0);
      if (!pointless) return;
      me.choices.shift();
      if (choice.type === "block") answerBlock(state, player, choice, false, rng);
      changed = true;
    });
  }
}

function fullShelves(state: GameState): number {
  return MARKETS.filter((market) => state.markets[market].draw.length > 0).length;
}

export function choose(state: GameState, player: number, id: number, answer: Answer, rng: Rng) {
  const me = state.players[player]!;
  const choice = me.choices.shift();
  const invalid = () => new RuleError("invalidChoice");
  if (choice?.id !== id) throw invalid();

  /** The choice, if this is the kind that was answered. */
  const as = <T extends Choice["type"]>(type: T): Extract<Choice, { type: T }> => {
    if (choice.type !== type) throw invalid();
    return choice as Choice as Extract<Choice, { type: T }>;
  };

  switch (answer.type) {
    case "chef":
      if (!as("chef").options.includes(answer.chef)) throw invalid();
      me.chef = answer.chef;
      break;
    case "block":
      answerBlock(state, player, as("block"), answer.play, rng);
      break;
    case "discard":
      as("discard");
      if (!takeOut(me.pantry, answer.ingredient)) throw invalid();
      discardIngredient(state, answer.ingredient);
      break;
    case "raid": {
      const shelf = state.markets[as("raid").market];
      const { ingredients } = answer;
      if (ingredients.length !== Math.min(2, shelf.draw.length) || !hasAll(shelf.draw, ingredients)) {
        throw invalid();
      }
      for (const item of ingredients) takeOut(shelf.draw, item);
      me.pantry.push(...ingredients);
      shelf.draw = shuffle(shelf.draw, rng);
      break;
    }
    case "recipe": {
      const { options, kind } = as("recipe");
      if (!options.includes(answer.recipeId)) throw invalid();
      me.recipes[kind] = answer.recipeId;
      state.recipes[kind].draw.unshift(...options.filter((id) => id !== answer.recipeId));
      break;
    }
    case "relief": {
      const { money } = as("relief");
      if (answer.take === "money") me.money += money;
      else removeGarbage(me, 2);
      break;
    }
    case "cards": {
      const { options, keep } = as("cards");
      const rest: ActionCard[] = [...options];
      if (answer.keep.length !== keep || !answer.keep.every((card) => takeOut(rest, card))) {
        throw invalid();
      }
      me.cards.push(...answer.keep);
      state.cards.discard.push(...rest);
      break;
    }
    case "shelves": {
      const { count } = as("shelves");
      const { markets } = answer;
      const different = new Set(markets).size === markets.length;
      if (!different || markets.length !== Math.min(count, fullShelves(state))) throw invalid();
      for (const market of markets) me.pantry.push(takeFromShelf(state, market));
      break;
    }
  }
}
