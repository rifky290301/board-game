import type { ActionCard, DishCard } from "./data/cards";
import type { Chef } from "./data/chefs";
import type { Ingredient, Market } from "./data/ingredients";
import type { Cuisine, RecipeKind } from "./data/recipes";
import type { Upgrade } from "./data/restaurants";

/** Where a chef can spend the day. */
export type Place = Market | "supplier";

/**
 * Before the first day there is one phase of its own:
 * - chefs: everyone secretly chooses one of two chefs
 *
 * A day goes through these phases, and everyone acts at the same time in all of them.
 * - plan: everyone secretly chooses where to go
 * - powers: some chefs can still move themselves or others
 * - auction: chefs who want the same ingredient bid for it
 * - shop: buying and bartering
 * - cook: cooking, and the bonuses that come with it
 */
export type Phase = "chefs" | "plan" | "powers" | "auction" | "shop" | "cook" | "finished";

export interface Plan {
  place: Place;
  /** The slot on display that this chef wants first. Always null at the supplier. */
  want: number | null;
}

// ---------------------------------------------------------------- actions

/** An action card that is played on its own. The others are played with a dish or as a block. */
export type CardPlay =
  | { card: "steal"; target: number; ingredient: Ingredient }
  | { card: "robbery" | "critic" | "pickpocket"; target: number }
  | { card: "contamination" | "roadblock" | "inspector" | "closure"; targets: number[] }
  | { card: "monopoly"; ingredient: Ingredient }
  | { card: "fridgeRaid" | "rats"; market: Market }
  | { card: "specialOrder"; market: Market; slot: number }
  | { card: "spiceAudit" | "discount" | "jackpot" | "spree" | "taxes" | "recycling" };

/** The powers that chefs decide to use. The other powers always work. */
export type PowerUse =
  | { power: "evict" | "swap" | "giveGarbage"; target: number }
  | { power: "requisition"; target: number; ingredient: Ingredient }
  | { power: "shelfAnywhere"; market: Market }
  | { power: "blackMarket" };

export interface Dish {
  kind: RecipeKind;
  /** What is used for each ingredient of the recipe, in the same order. */
  use: Ingredient[][];
  /** Adds sambal to a basic dish or nutmeg to a gourmet dish, for one more point. */
  boost: boolean;
  card: DishCard | null;
  /** The ingredient that comes back, for restaurants with that bonus. */
  keep: Ingredient | null;
  /** The meat that someone must throw away, after cooking with vegetables instead of meat. */
  spoil: { target: number; ingredient: Ingredient } | null;
}

/** One side of a trade. */
export interface Bundle {
  money: number;
  garbage: number;
  ingredients: Ingredient[];
  /** Recipe ids. Everyone keeps one of each kind, so these are swapped for the same kind. */
  recipes: string[];
  upgrades: Upgrade[];
  /** Only for the side that makes the offer, because the cards of others are secret. */
  cards: ActionCard[];
}

export interface Offer {
  id: number;
  from: number;
  /** null for an offer that anyone can accept. */
  to: number | null;
  give: Bundle;
  take: Bundle;
}

export type Answer =
  | { type: "chef"; chef: Chef }
  | { type: "block"; play: boolean }
  | { type: "discard"; ingredient: Ingredient }
  | { type: "raid"; ingredients: Ingredient[] }
  | { type: "recipe"; recipeId: string }
  | { type: "relief"; take: "garbage" | "money" }
  | { type: "cards"; keep: ActionCard[] }
  | { type: "shelves"; markets: Market[] };

export type Action =
  | ({ type: "go" } & Plan)
  | { type: "usePower"; use: PowerUse }
  | { type: "playCard"; play: CardPlay }
  /** Garbage only breaks a tie between chefs who bid all their money. */
  | { type: "bid"; money: number; garbage: number }
  | { type: "fold" }
  | { type: "buy"; market: Market; slot: number }
  /** Buys the top card of the shelf, unseen. */
  | { type: "buyShelf"; market: Market }
  | { type: "buyCard" }
  | { type: "buyUpgrade"; upgrade: Upgrade }
  | { type: "sellCoffee" }
  | { type: "dump"; count: number }
  /** Helps to get the rats out of a market. */
  | { type: "payRats"; market: Market; amount: number }
  /** Pays the chef who closed this restaurant. */
  | { type: "reopen" }
  | { type: "offer"; to: number | null; give: Bundle; take: Bundle }
  | { type: "accept"; offerId: number }
  /** Takes an offer back, or declines one that was only for this player. */
  | { type: "withdraw"; offerId: number }
  | { type: "cook"; dish: Dish }
  /** Answers the first of the choices that are waiting for this player. */
  | { type: "choose"; id: number; answer: Answer }
  /** Nothing more to do in this phase. */
  | { type: "done" };

// ---------------------------------------------------------------- state

/** Something that one chef does to another, who may be able to block it. */
export type Strike =
  | { type: "steal" | "monopoly" | "requisition" | "spoil"; ingredient: Ingredient }
  | { type: "toll"; amount: number }
  | {
      type:
        | "robbery"
        | "contamination"
        | "inspector"
        | "closure"
        | "critic"
        | "pickpocket"
        | "roadblock"
        | "taxes"
        | "spiceAudit"
        | "evict"
        | "swap"
        | "giveGarbage";
    };

/** A decision that a player must make before anything else. */
export type Choice =
  | { type: "chef"; options: Chef[] }
  | {
      type: "block";
      by: number;
      target: number;
      strike: Strike;
      /** True when it is the attacker who can block the block of the target. */
      saving: boolean;
    }
  | { type: "discard" }
  | { type: "raid"; market: Market }
  | { type: "recipe"; kind: RecipeKind; options: string[] }
  | { type: "relief"; money: number }
  | { type: "cards"; options: ActionCard[]; keep: number }
  | { type: "shelves"; count: number };

/** The number keeps a second click from answering the next choice. */
export type PendingChoice = Choice & { id: number };

/** What is only true for one day. */
export interface Today {
  /** null until the plans are revealed, and for chefs who were sent away or stopped. */
  place: Place | null;
  /** The slot that is held for this chef. */
  want: number | null;
  /** The market that this chef was sent away from. */
  evictedFrom: Market | null;
  roadblocked: boolean;
  /** Who closed this restaurant. */
  closedBy: number | null;
  powerUsed: boolean;
  cardPlayed: boolean;
  discount: boolean;
  spree: boolean;
  gotFreeMeat: boolean;
  cooked: RecipeKind[];
  /** Has nothing more to do in this phase. */
  ready: boolean;
}

/** What everyone can see of a player. */
export interface PublicPlayer {
  /** Also says which restaurant it is. */
  cuisine: Cuisine;
  /** null until it is chosen, and for the others until everyone has chosen. */
  chef: Chef | null;
  money: number;
  points: number;
  garbage: number;
  /** From the dishes of today, which does not count until tomorrow. */
  freshGarbage: number;
  /** How many bonuses the restaurant has had. */
  level: number;
  pantry: Ingredient[];
  /** null only while its owner is choosing a new one. */
  recipes: Record<RecipeKind, string | null>;
  upgrades: Upgrade[];
  /** Every dish so far, oldest first. */
  cooked: CookedDish[];
  /** Some powers cannot be used on the same chef two days in a row. */
  lastTarget: { player: number; day: number } | null;
  today: Today;
}

export interface CookedDish {
  recipeId: string;
  /** What it brought in, which garbage and extras can make different from the recipe. */
  points: number;
}

export interface PlayerState extends PublicPlayer {
  plan: Plan | null;
  cards: ActionCard[];
  choices: PendingChoice[];
}

export interface Auction {
  market: Market;
  slot: number;
  ingredient: Ingredient;
  /** Who has not given up yet. */
  bidders: number[];
  high: { player: number; money: number; garbage: number } | null;
}

/** Only the owner can buy at a market with rats. */
export interface Rats {
  owner: number;
  paid: number;
  day: number;
}

export type LogEvent =
  | { type: "chef"; player: number; chef: Chef }
  | { type: "day"; day: number }
  | { type: "power"; player: number; power: Chef }
  | { type: "card"; player: number; card: ActionCard }
  /** A strike that was not blocked. */
  | { type: "hit"; player: number; target: number; strike: Strike["type"]; ingredient?: Ingredient; amount?: number }
  | { type: "blocked"; player: number }
  | { type: "auction"; player: number; ingredient: Ingredient; money: number; garbage: number }
  | { type: "buy"; player: number; ingredient: Ingredient; price: number; shelf: boolean }
  | { type: "buyCard"; player: number }
  | { type: "upgrade"; player: number; upgrade: Upgrade }
  | { type: "sellCoffee"; player: number }
  | { type: "dump"; player: number; count: number }
  | { type: "payRats"; player: number; market: Market; amount: number }
  | { type: "reopen"; player: number }
  | { type: "trade"; player: number; partner: number }
  | { type: "cook"; player: number; recipeId: string; points: number; garbage: number }
  | { type: "level"; player: number; level: number };

export type LogEntry = LogEvent & { seq: number };

export interface PlayerResult {
  player: number;
  rank: number;
  points: number;
  gourmet: number;
  basic: number;
  money: number;
}

interface PublicState {
  phase: Phase;
  day: number;
  turn: number;
  rats: Partial<Record<Market, Rats>>;
  auctions: Auction[];
  offers: Offer[];
  log: LogEntry[];
  /** Ordered by rank once the game is finished. */
  results: PlayerResult[] | null;
}

/** The part of the state and of a view that the rules in `engine/table.ts` need. */
export interface Table extends PublicState {
  players: PublicPlayer[];
  markets: Record<Market, { display: (Ingredient | null)[] }>;
}

export interface Deck<Card> {
  /** The last one is on top. */
  draw: Card[];
  discard: Card[];
}

export interface GameState extends PublicState {
  players: PlayerState[];
  markets: Record<Market, Deck<Ingredient> & { display: (Ingredient | null)[] }>;
  recipes: Record<RecipeKind, Deck<string>>;
  cards: Deck<ActionCard>;
  /** Whether the toll of today has been collected. */
  tolled: boolean;
  /** For offers and choices. */
  nextId: number;
}

export interface PlayerView extends PublicPlayer {
  cardCount: number;
  /** Has chosen where to go. */
  planned: boolean;
  /** Is making a decision that others may have to wait for. */
  choosing: boolean;
}

/** What one player is allowed to know. This is all that clients and bots get. */
export interface GameView extends PublicState {
  players: PlayerView[];
  markets: Record<Market, { display: (Ingredient | null)[]; shelfCount: number; discard: Ingredient[] }>;
  you: {
    index: number;
    plan: Plan | null;
    cards: ActionCard[];
    choice: PendingChoice | null;
    /** What is on the shelf that this player is searching, in no particular order. */
    raid: Ingredient[];
  };
}
