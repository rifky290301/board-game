import { describe, expect, test } from "bun:test";
import {
  CARD_COUNTS,
  CHEF_IDS,
  COPIES,
  CUISINES,
  INGREDIENTS,
  MARKET_INFO,
  marketOf,
  RECIPE_KINDS,
  RECIPES,
  RESTAURANTS,
} from "../../src/restaurant";

describe("the cards of the restaurant game", () => {
  test("there are as many as in the rules", () => {
    expect(INGREDIENTS.length * COPIES).toBe(174);
    expect(Object.values(CARD_COUNTS).reduce((sum, n) => sum + n, 0)).toBe(36);
    expect(CHEF_IDS).toHaveLength(12);
    expect(RECIPES).toHaveLength(48);
    expect(new Set(RECIPES.map(({ id }) => id)).size).toBe(48);
  });

  test("every cuisine has a restaurant and as many recipes as the others", () => {
    for (const cuisine of CUISINES) {
      expect(RESTAURANTS[cuisine].levels).toHaveLength(3);
      for (const kind of RECIPE_KINDS) {
        const own = RECIPES.filter((recipe) => recipe.cuisine === cuisine && recipe.kind === kind);
        expect(own).toHaveLength(3);
      }
    }
  });

  test.each([...RECIPES])("$name is worth what its ingredients cost", (recipe) => {
    const cost = recipe.ingredients.reduce((sum, item) => sum + MARKET_INFO[marketOf(item)].price, 0);
    expect(recipe.points).toBe(Math.round((cost / 100) * 0.7));
    expect(new Set(recipe.ingredients).size).toBe(recipe.ingredients.length);
  });

  test.each([...RECIPES])("$name leaves about as much garbage as it brings points", (recipe) => {
    expect(Math.abs(recipe.garbage - (recipe.points - 1))).toBeLessThanOrEqual(1);
  });

  test("some dishes leave no garbage, and none leaves more than six bags", () => {
    const bags = RECIPES.map(({ garbage }) => garbage);
    expect(Math.min(...bags)).toBe(0);
    expect(Math.max(...bags)).toBe(6);
  });
});
