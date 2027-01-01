/** What each market sells. There are six cards of every ingredient. */
const STOCK = {
  carbs: ["rice", "noodles", "flour", "cassava", "sago"],
  /** Fruits in the eyes of a botanist, so chillies and peanuts are here too. */
  garden: ["coconut", "peanut", "tomato", "chilli", "jackfruit"],
  vegetables: ["onion", "turmeric", "lemongrass", "greens", "sprouts"],
  meat: ["beef", "chicken", "goat", "fish", "shrimp"],
  prepared: ["egg", "tofu", "coconutMilk", "sweetSoy"],
  /** Each of these can do something of its own, see `engine/dish.ts`, `engine/kitchen.ts` and `engine/shop.ts`. */
  mystery: ["magicSpice", "nutmeg", "tempeh", "sambal", "luwakCoffee"],
} as const;

export type Market = keyof typeof STOCK;
export type Ingredient = (typeof STOCK)[Market][number];

export const MARKETS = Object.keys(STOCK) as Market[];
export const INGREDIENTS: readonly Ingredient[] = Object.values(STOCK).flat();
export const COPIES = 6;

/** What one ingredient costs, and how many lie open for everyone to see. */
export const MARKET_INFO: Record<Market, { price: number; slots: number }> = {
  carbs: { price: 100, slots: 4 },
  garden: { price: 100, slots: 4 },
  vegetables: { price: 100, slots: 4 },
  meat: { price: 200, slots: 4 },
  // The original board has room for 3 here. 4 is a choice of our own.
  prepared: { price: 200, slots: 4 },
  mystery: { price: 300, slots: 4 },
};

const HOME = new Map(
  MARKETS.flatMap((market) => STOCK[market].map((item) => [item as Ingredient, market] as const)),
);

export function marketOf(ingredient: Ingredient): Market {
  return HOME.get(ingredient)!;
}

export function stockOf(market: Market): readonly Ingredient[] {
  return STOCK[market];
}
