import type { Cuisine } from "./recipes";

/** Sold by the supplier. Everyone can have one of each. */
export const UPGRADE_PRICES = {
  /** Choose the next basic recipe from four. */
  basicBook: 200,
  /** Choose the next gourmet recipe from four. */
  gourmetBook: 300,
  /** Cook both recipes on the same day. */
  cooktop: 300,
  /** Both of these raise the daily income by 100. */
  ads: 400,
  celebrity: 600,
} as const;
export type Upgrade = keyof typeof UPGRADE_PRICES;
export const UPGRADES = Object.keys(UPGRADE_PRICES) as Upgrade[];

/** Bonuses that stay for the rest of the game. */
export type Perk =
  | "lessGarbage"
  | "dumpAnywhere"
  | "basicPoint"
  | "gourmetPoint"
  | "dishMoney"
  | "keepIngredient"
  | "cheapPrepared"
  | "cheapMeat"
  | "cheapMystery";

export type Bonus =
  | { type: "money"; amount: number }
  /** Two bags of garbage gone, or some money. */
  | { type: "relief"; money: number }
  /** An upgrade for free, or `instead` for those who have it. */
  | { type: "upgrade"; upgrade: Upgrade; instead: number }
  | { type: "cards"; draw: number; keep: number }
  /** One card from the shelf of each of `count` different markets. */
  | { type: "shelves"; count: number }
  | { type: "perk"; perk: Perk };

/** Points at which a restaurant gets its next bonus. */
export const LEVELS = [3, 7, 12] as const;

/** One restaurant for every cuisine. Dishes of its own cuisine are worth a point more. */
export const RESTAURANTS: Record<Cuisine, { name: string; levels: [Bonus, Bonus, Bonus] }> = {
  sumatera: {
    name: "RM Tambuah Ciek",
    levels: [
      { type: "money", amount: 300 },
      { type: "money", amount: 600 },
      { type: "money", amount: 900 },
    ],
  },
  betawi: {
    name: "Warung Kagak Pulang",
    levels: [
      { type: "relief", money: 300 },
      { type: "perk", perk: "lessGarbage" },
      { type: "perk", perk: "dumpAnywhere" },
    ],
  },
  sunda: {
    name: "Saung Wareg Pisan",
    levels: [
      { type: "shelves", count: 1 },
      { type: "shelves", count: 2 },
      { type: "shelves", count: 3 },
    ],
  },
  jawa: {
    name: "Omah Mangan",
    levels: [
      { type: "upgrade", upgrade: "basicBook", instead: 400 },
      { type: "upgrade", upgrade: "gourmetBook", instead: 600 },
      { type: "perk", perk: "basicPoint" },
    ],
  },
  bali: {
    name: "Warung Jaen Sajan",
    levels: [
      { type: "upgrade", upgrade: "ads", instead: 300 },
      { type: "upgrade", upgrade: "celebrity", instead: 500 },
      { type: "upgrade", upgrade: "cooktop", instead: 300 },
    ],
  },
  kalimantan: {
    name: "Depot Nyaman Banar",
    levels: [
      { type: "perk", perk: "cheapPrepared" },
      { type: "perk", perk: "cheapMeat" },
      { type: "perk", perk: "cheapMystery" },
    ],
  },
  sulawesi: {
    name: "Kios Mantap Mentong",
    levels: [
      { type: "perk", perk: "dishMoney" },
      { type: "perk", perk: "keepIngredient" },
      { type: "perk", perk: "gourmetPoint" },
    ],
  },
  papua: {
    name: "Dapur Pace Mace",
    levels: [
      { type: "cards", draw: 1, keep: 1 },
      { type: "cards", draw: 2, keep: 1 },
      { type: "cards", draw: 3, keep: 2 },
    ],
  },
};
