import type { Ingredient } from "./ingredients";

export const CUISINES = [
  "sumatera",
  "betawi",
  "sunda",
  "jawa",
  /** Bali and Nusa Tenggara. */
  "bali",
  "kalimantan",
  "sulawesi",
  /** Maluku and Papua. */
  "papua",
] as const;
export type Cuisine = (typeof CUISINES)[number];

export const RECIPE_KINDS = ["basic", "gourmet"] as const;
export type RecipeKind = (typeof RECIPE_KINDS)[number];

export interface Recipe {
  id: string;
  name: string;
  kind: RecipeKind;
  cuisine: Cuisine;
  ingredients: readonly Ingredient[];
  points: number;
  /** Bags of garbage that are left after cooking. */
  garbage: number;
}

type Row = [name: string, points: number, garbage: number, ingredients: Ingredient[]];

/** Points follow from what the ingredients cost; `data.test.ts` checks that. */
const BOOK: Record<Cuisine, Record<RecipeKind, Row[]>> = {
  sumatera: {
    basic: [
      ["Dendeng Balado", 3, 0, ["beef", "chilli", "onion"]],
      ["Pempek", 4, 1, ["fish", "sago", "egg"]],
      ["Mi Aceh", 4, 2, ["noodles", "shrimp", "chilli", "sweetSoy"]],
    ],
    gourmet: [
      ["Rendang", 6, 1, ["beef", "coconutMilk", "coconut", "lemongrass", "chilli", "onion"]],
      ["Gulai Kambing", 5, 2, ["goat", "coconutMilk", "turmeric", "lemongrass", "cassava"]],
      ["Nasi Kapau", 6, 3, ["rice", "jackfruit", "beef", "coconutMilk", "greens", "turmeric"]],
    ],
  },
  betawi: {
    basic: [
      ["Kerak Telor", 3, 1, ["rice", "egg", "coconut"]],
      ["Nasi Uduk", 3, 0, ["rice", "coconutMilk", "lemongrass"]],
      ["Ketoprak", 4, 1, ["tofu", "noodles", "sprouts", "peanut"]],
    ],
    gourmet: [
      ["Soto Betawi", 5, 1, ["beef", "coconutMilk", "tomato", "lemongrass", "onion"]],
      ["Gado-Gado", 5, 1, ["tofu", "egg", "peanut", "greens", "sprouts"]],
      ["Nasi Kebuli", 6, 2, ["rice", "goat", "coconutMilk", "shrimp", "tomato"]],
    ],
  },
  sunda: {
    basic: [
      ["Surabi", 3, 0, ["flour", "coconutMilk", "coconut"]],
      ["Batagor", 4, 1, ["tofu", "fish", "flour", "peanut"]],
      ["Sate Maranggi", 4, 1, ["goat", "sweetSoy", "tomato"]],
    ],
    gourmet: [
      ["Nasi Timbel", 5, 1, ["rice", "chicken", "tofu", "greens", "chilli"]],
      ["Pepes Ikan", 5, 1, ["fish", "turmeric", "lemongrass", "tomato", "chilli", "onion"]],
      ["Empal Gentong", 6, 2, ["beef", "coconutMilk", "turmeric", "sprouts", "onion", "rice"]],
    ],
  },
  jawa: {
    basic: [
      ["Pecel", 3, 1, ["greens", "sprouts", "peanut", "cassava"]],
      ["Tempe Mendoan", 4, 0, ["tempeh", "flour", "onion"]],
      ["Nasi Goreng", 4, 1, ["rice", "egg", "sweetSoy", "chilli"]],
    ],
    gourmet: [
      ["Gudeg", 6, 1, ["jackfruit", "coconutMilk", "egg", "chicken", "onion"]],
      ["Rawon", 5, 2, ["beef", "sprouts", "egg", "lemongrass", "flour"]],
      ["Tongseng", 6, 2, ["goat", "coconutMilk", "sweetSoy", "tomato", "greens"]],
    ],
  },
  bali: {
    basic: [
      ["Plecing Kangkung", 2, 0, ["greens", "tomato", "chilli"]],
      ["Sate Lilit", 3, 1, ["fish", "coconut", "lemongrass"]],
      ["Lawar Nangka", 3, 1, ["jackfruit", "coconut", "turmeric", "onion"]],
    ],
    gourmet: [
      ["Ayam Betutu", 5, 1, ["chicken", "turmeric", "lemongrass", "cassava", "chilli", "onion"]],
      ["Nasi Campur Bali", 6, 2, ["rice", "chicken", "shrimp", "egg", "peanut"]],
      ["Ayam Taliwang", 6, 3, ["chicken", "shrimp", "coconut", "tomato", "chilli", "greens"]],
    ],
  },
  kalimantan: {
    basic: [
      ["Tumis Mandai", 2, 0, ["jackfruit", "onion", "chilli"]],
      ["Bubur Pedas", 3, 0, ["rice", "cassava", "coconut", "turmeric"]],
      ["Ketupat Kandangan", 4, 1, ["rice", "fish", "coconutMilk"]],
    ],
    gourmet: [
      ["Soto Banjar", 5, 1, ["chicken", "egg", "noodles", "rice", "onion"]],
      ["Gangan Asam", 5, 1, ["fish", "turmeric", "lemongrass", "tomato", "cassava", "jackfruit"]],
      ["Ayam Masak Habang", 6, 2, ["chicken", "egg", "sweetSoy", "tomato", "chilli"]],
    ],
  },
  sulawesi: {
    basic: [
      ["Tinutuan", 2, 0, ["rice", "cassava", "greens"]],
      ["Kapurung", 4, 1, ["sago", "shrimp", "greens", "peanut"]],
      ["Jalangkote", 4, 1, ["flour", "noodles", "egg", "sprouts"]],
    ],
    gourmet: [
      ["Coto Makassar", 5, 2, ["beef", "peanut", "lemongrass", "onion", "tofu"]],
      ["Konro Bakar", 6, 3, ["beef", "sweetSoy", "peanut", "turmeric", "jackfruit", "sago"]],
      ["Ayam Woku", 5, 1, ["chicken", "turmeric", "lemongrass", "tomato", "chilli", "sprouts"]],
    ],
  },
  papua: {
    basic: [
      ["Papeda", 3, 0, ["sago", "fish", "turmeric"]],
      ["Bagea", 3, 0, ["sago", "peanut", "egg"]],
      ["Ikan Colo-Colo", 4, 1, ["fish", "tomato", "chilli", "onion"]],
    ],
    gourmet: [
      ["Udang Selingkuh", 5, 2, ["shrimp", "sago", "greens", "cassava", "tomato", "onion"]],
      ["Kohu-Kohu", 5, 1, ["fish", "coconut", "sprouts", "cassava", "chilli", "greens"]],
      ["Ikan Kuah Pala", 6, 1, ["fish", "nutmeg", "tomato", "lemongrass", "sago"]],
    ],
  },
};

export const RECIPES: readonly Recipe[] = CUISINES.flatMap((cuisine) =>
  RECIPE_KINDS.flatMap((kind) =>
    BOOK[cuisine][kind].map(([name, points, garbage, ingredients]) => ({
      id: name.toLowerCase().replaceAll(" ", "-"),
      name,
      kind,
      cuisine,
      ingredients,
      points,
      garbage,
    })),
  ),
);

const byId = new Map(RECIPES.map((recipe) => [recipe.id, recipe]));

export function getRecipe(id: string): Recipe {
  const recipe = byId.get(id);
  if (!recipe) throw new Error(`Unknown recipe ${id}`);
  return recipe;
}
