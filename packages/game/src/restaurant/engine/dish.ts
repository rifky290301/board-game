import { marketOf, type Ingredient } from "../data/ingredients";
import type { Recipe } from "../data/recipes";
import type { PublicPlayer } from "../types";

type Cook = Pick<PublicPlayer, "chef" | "pantry">;

/** Whether these cards can stand for one ingredient of a recipe. */
export function covers(
  chef: PublicPlayer["chef"],
  need: Ingredient,
  cards: readonly Ingredient[],
  vegan: boolean,
): boolean {
  const [card, second] = cards;
  if (!card) return false;
  const wanted = marketOf(need);
  if (second) {
    return (
      cards.length === 2 &&
      chef === "vegetablesForMeat" &&
      wanted === "meat" &&
      cards.every((c) => marketOf(c) === "vegetables")
    );
  }
  if (card === need || card === "magicSpice") return true;
  const given = marketOf(card);
  if (wanted === "meat" && (card === "tempeh" || (chef === "butcher" && given === "meat"))) return true;
  if (wanted === "vegetables" && chef === "meatForVegetables" && given === "meat") return true;
  return (
    vegan &&
    (wanted === "meat" || wanted === "prepared") &&
    (given === "garden" || given === "vegetables")
  );
}

/** How much it hurts to use a card for something else, or to have nothing to use. */
const LOSS: Partial<Record<Ingredient, number>> = { magicSpice: 3, tempeh: 2 };
const MISSING = 100;

/** The best way to cook a recipe with what is in the pantry, and what is missing for it. */
export function bestUse(
  { chef, pantry }: Cook,
  recipe: Recipe,
  vegan = false,
): { use: (Ingredient[] | null)[]; missing: Ingredient[] } {
  const stock = new Map<Ingredient, number>();
  for (const item of pantry) stock.set(item, (stock.get(item) ?? 0) + 1);
  const kinds = [...stock.keys()];
  const count = (item: Ingredient) => stock.get(item) ?? 0;
  const needs = recipe.ingredients;

  /** Cheapest first, so that the first complete solution is nearly always the best. */
  const options = needs.map((need) => {
    const list: { cards: Ingredient[]; loss: number }[] = [];
    if (count(need) > 0) list.push({ cards: [need], loss: 0 });
    for (const item of kinds) {
      if (item !== need && covers(chef, need, [item], vegan)) {
        list.push({ cards: [item], loss: LOSS[item] ?? (marketOf(item) === "meat" ? 2 : 1) });
      }
    }
    if (chef === "vegetablesForMeat" && marketOf(need) === "meat") {
      const vegetables = kinds.filter((item) => marketOf(item) === "vegetables");
      vegetables.forEach((a, i) => {
        for (const b of vegetables.slice(i)) list.push({ cards: [a, b], loss: 1.5 });
      });
    }
    return list.sort((a, b) => a.loss - b.loss);
  });

  let best: (Ingredient[] | null)[] = needs.map(() => null);
  let bestLoss = Infinity;
  const current: (Ingredient[] | null)[] = [];
  const search = (index: number, loss: number) => {
    if (loss >= bestLoss) return;
    if (index === needs.length) {
      best = [...current];
      bestLoss = loss;
      return;
    }
    for (const { cards, loss: extra } of options[index]!) {
      for (const card of cards) stock.set(card, count(card) - 1);
      if (cards.every((card) => count(card) >= 0)) {
        current[index] = cards;
        search(index + 1, loss + extra);
      }
      for (const card of cards) stock.set(card, count(card) + 1);
    }
    current[index] = null;
    search(index + 1, loss + MISSING);
  };
  search(0, 0);
  return { use: best, missing: needs.filter((_, i) => !best[i]) };
}

/** The mystery ingredient that makes a dish of this kind worth more. */
export function boosterOf(recipe: Recipe): Ingredient {
  return recipe.kind === "basic" ? "sambal" : "nutmeg";
}
