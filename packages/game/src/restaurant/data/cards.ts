/** How many there are of each action card. */
export const CARD_COUNTS = {
  /** Stops a card or a power that is aimed at you, or someone else's block. */
  block: 8,
  /** Takes an ingredient of your choice from another chef. */
  steal: 5,
  /** Takes half of someone's money. */
  robbery: 5,
  /** With a dish: one point more. */
  review: 1,
  /** With a dish: plants instead of meat and prepared food. */
  vegan: 1,
  /** Everyone gets two bags of garbage for each magic spice they have, you included. */
  spiceAudit: 1,
  /** Chefs of your choice get a bag of garbage and lose an ingredient. */
  contamination: 1,
  /** Everything costs you half today. */
  discount: 1,
  /** Before shopping: two chefs pay you 100 for each bag of garbage they have. */
  inspector: 1,
  /** Two ingredients of your choice from the shelf of any market. */
  fridgeRaid: 1,
  /** Before shopping: two restaurants cannot cook today, unless they pay you 500. */
  closure: 1,
  /** 800 for having two of the same ingredient. */
  jackpot: 1,
  /** Everyone gives you all they have of one ingredient. */
  monopoly: 1,
  /** Someone loses a point. */
  critic: 1,
  /** Takes a card from another chef, unseen. */
  pickpocket: 1,
  /** Only you can buy at one market, until the others have paid 500 together. */
  rats: 1,
  /** Before shopping: chefs of your choice cannot buy anything today. */
  roadblock: 1,
  /** You can buy at every market today. */
  spree: 1,
  /** One ingredient from any display for free. */
  specialOrder: 1,
  /** 200 from everyone. */
  taxes: 1,
  /** Removes up to three bags of garbage, and earns 100 for each. */
  recycling: 1,
} as const;

export type ActionCard = keyof typeof CARD_COUNTS;
export const ACTION_CARDS = Object.keys(CARD_COUNTS) as ActionCard[];
/** These only work before the chefs go shopping. */
export const EARLY_CARDS: readonly ActionCard[] = ["inspector", "closure", "roadblock"];
/** These go with a dish. */
export const DISH_CARDS = ["review", "vegan"] as const satisfies readonly ActionCard[];
export type DishCard = (typeof DISH_CARDS)[number];
