/** Every chef has one power, which is also their id. */
export const CHEFS = {
  /** Before shopping: sends one chef away from the market they share. */
  evict: "Mbok Galak",
  /** Everyone else at the same place pays 100 more for each thing. */
  surcharge: "Nyonya Gengsi",
  /** Cooks with meat instead of vegetables, and earns 200 for a dish with two meats or more. */
  meatForVegetables: "Bang Otot",
  /** Before shopping: pays 100 to change places with another chef. */
  swap: "Neng Drama",
  /** Cooks with two vegetables instead of a meat, and then makes someone throw a meat away. */
  vegetablesForMeat: "Kak Daun",
  /** Once a day: buys an ingredient that another chef does not need, for 100. */
  requisition: "Pak Komandan",
  /** Once a day: buys from the shelf of any market. */
  shelfAnywhere: "Pakde Blusukan",
  /** Nobody else can buy what is on display at the market where this chef is. */
  blockCounters: "Bu Borong",
  /** Gets a free meat with the first one bought each day, and cooks with any meat. */
  butcher: "Bu Jagal",
  /** Before shopping: gives one bag of garbage to another chef. */
  giveGarbage: "Mas Jorok",
  /** Once a day: buys an action card anywhere. */
  blackMarket: "Bos Gelap",
  /** Everyone else at the same market pays this chef before shopping. */
  toll: "Kang Parkir",
} as const;

export type Chef = keyof typeof CHEFS;
export const CHEF_IDS = Object.keys(CHEFS) as Chef[];
