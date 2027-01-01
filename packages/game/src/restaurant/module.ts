import { z } from "zod";
import type { GameModule } from "../core/game";
import { chooseBotAction } from "./bot";
import { ACTION_CARDS, DISH_CARDS } from "./data/cards";
import { CHEF_IDS } from "./data/chefs";
import { INGREDIENTS, MARKETS } from "./data/ingredients";
import { RECIPE_KINDS } from "./data/recipes";
import { UPGRADES } from "./data/restaurants";
import { applyAction, createGame, mustAct, viewFor } from "./engine/game";
import { MAX_PLAYERS, MIN_PLAYERS } from "./engine/table";
import type { Action, Answer, Choice, GameState, GameView } from "./types";

/** Before the first day, everyone still has to read about their restaurant and two chefs. */
const MIN_CHEFS_SECONDS = 60;
/** And on the first day about the markets. */
const MIN_FIRST_PLAN_SECONDS = 60;
/** For the phases in which most chefs only watch. */
const MAX_SIDE_SECONDS = 20;
const BID_SECONDS = 10;
const CHOICE_SECONDS = 15;

const settings = z.object({});

const player = z.number().int().min(0).max(MAX_PLAYERS - 1);
const amount = z.number().int().min(0).max(1_000_000);
/** All money comes in hundreds. */
const money = amount.multipleOf(100);
const slot = z.number().int().min(0).max(3);
const ingredient = z.enum(INGREDIENTS);
const market = z.enum(MARKETS);
const upgrade = z.enum(UPGRADES);
const recipeId = z.string().max(64);
const card = z.enum(ACTION_CARDS);
const targets = z.array(player).max(MAX_PLAYERS);

const cardPlay = z.discriminatedUnion("card", [
  z.object({ card: z.literal("steal"), target: player, ingredient }),
  z.object({ card: z.enum(["robbery", "critic", "pickpocket"]), target: player }),
  z.object({ card: z.enum(["contamination", "roadblock", "inspector", "closure"]), targets }),
  z.object({ card: z.literal("monopoly"), ingredient }),
  z.object({ card: z.enum(["fridgeRaid", "rats"]), market }),
  z.object({ card: z.literal("specialOrder"), market, slot }),
  z.object({ card: z.enum(["spiceAudit", "discount", "jackpot", "spree", "taxes", "recycling"]) }),
]);

const powerUse = z.discriminatedUnion("power", [
  z.object({ power: z.enum(["evict", "swap", "giveGarbage"]), target: player }),
  z.object({ power: z.literal("requisition"), target: player, ingredient }),
  z.object({ power: z.literal("shelfAnywhere"), market }),
  z.object({ power: z.literal("blackMarket") }),
]);

const bundle = z.object({
  money,
  garbage: amount,
  ingredients: z.array(ingredient).max(40),
  recipes: z.array(recipeId).max(RECIPE_KINDS.length),
  upgrades: z.array(upgrade).max(UPGRADES.length),
  cards: z.array(card).max(36),
});

const answer = z.discriminatedUnion("type", [
  z.object({ type: z.literal("chef"), chef: z.enum(CHEF_IDS) }),
  z.object({ type: z.literal("block"), play: z.boolean() }),
  z.object({ type: z.literal("discard"), ingredient }),
  z.object({ type: z.literal("raid"), ingredients: z.array(ingredient).max(2) }),
  z.object({ type: z.literal("recipe"), recipeId }),
  z.object({ type: z.literal("relief"), take: z.enum(["garbage", "money"]) }),
  z.object({ type: z.literal("cards"), keep: z.array(card).max(3) }),
  z.object({ type: z.literal("shelves"), markets: z.array(market).max(3) }),
]);

const dish = z.object({
  kind: z.enum(RECIPE_KINDS),
  use: z.array(z.array(ingredient).min(1).max(2)).max(8),
  boost: z.boolean(),
  card: z.enum(DISH_CARDS).nullable(),
  keep: ingredient.nullable(),
  spoil: z.object({ target: player, ingredient }).nullable(),
});

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("go"), place: z.enum([...MARKETS, "supplier"]), want: slot.nullable() }),
  z.object({ type: z.literal("usePower"), use: powerUse }),
  z.object({ type: z.literal("playCard"), play: cardPlay }),
  z.object({ type: z.literal("bid"), money, garbage: z.number().int().min(0).max(20) }),
  z.object({ type: z.literal("fold") }),
  z.object({ type: z.literal("buy"), market, slot }),
  z.object({ type: z.literal("buyShelf"), market }),
  z.object({ type: z.literal("buyCard") }),
  z.object({ type: z.literal("buyUpgrade"), upgrade }),
  z.object({ type: z.literal("sellCoffee") }),
  z.object({ type: z.literal("dump"), count: amount.min(1) }),
  z.object({ type: z.literal("payRats"), market, amount: money.min(100) }),
  z.object({ type: z.literal("reopen") }),
  z.object({ type: z.literal("offer"), to: player.nullable(), give: bundle, take: bundle }),
  z.object({ type: z.literal("accept"), offerId: amount }),
  z.object({ type: z.literal("withdraw"), offerId: amount }),
  z.object({ type: z.literal("cook"), dish }),
  z.object({ type: z.literal("choose"), id: amount, answer }),
  z.object({ type: z.literal("done") }),
]);

export type RestaurantSettings = z.infer<typeof settings>;

export interface RestaurantTypes {
  settings: RestaurantSettings;
  state: GameState;
  action: Action;
  view: GameView;
}

/** Only goes up when someone bids. */
function totalBids({ auctions }: GameState): number {
  return auctions.reduce((sum, { high }) => sum + (high ? high.money + high.garbage : 0), 0);
}

/** The first answer that is legal. */
function simpleAnswer({ players, markets }: GameState, player: number, choice: Choice): Answer {
  switch (choice.type) {
    case "chef":
      return { type: "chef", chef: choice.options[0]! };
    case "block":
      return { type: "block", play: false };
    case "discard":
      return { type: "discard", ingredient: players[player]!.pantry[0]! };
    case "raid":
      return { type: "raid", ingredients: markets[choice.market].draw.slice(-2) };
    case "recipe":
      return { type: "recipe", recipeId: choice.options[0]! };
    case "relief":
      return { type: "relief", take: "money" };
    case "cards":
      return { type: "cards", keep: choice.options.slice(0, choice.keep) };
    case "shelves": {
      const full = MARKETS.filter((market) => markets[market].draw.length > 0);
      return { type: "shelves", markets: full.slice(0, choice.count) };
    }
  }
}

/** Restaurants from all over Indonesia compete for guests: buy, barter and cook. */
export const restaurantGame: GameModule<RestaurantTypes> = {
  id: "restaurant",
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  settings,
  action,

  create: (_settings, playerCount, rng) => createGame({ playerCount, rng }),
  apply: applyAction,
  viewFor,
  mustAct,

  chooseBotAction,
  fallbackActions(state, player) {
    const [choice] = state.players[player]!.choices;
    if (choice) return [{ type: "choose", id: choice.id, answer: simpleAnswer(state, player, choice) }];
    return [
      { type: "done" },
      { type: "fold" },
      { type: "go", place: "supplier", want: null },
      { type: "go", place: "carbs", want: null },
    ];
  },

  clockSeconds({ phase, day }, turnSeconds) {
    if (turnSeconds === 0) return 0;
    if (phase === "chefs") return Math.max(turnSeconds, MIN_CHEFS_SECONDS);
    if (phase === "plan" && day === 1) return Math.max(turnSeconds, MIN_FIRST_PLAN_SECONDS);
    return phase === "powers" || phase === "auction" ? Math.min(turnSeconds, MAX_SIDE_SECONDS) : turnSeconds;
  },
  decisionSeconds(before, after) {
    const isNew = after.players.some(({ choices: [choice] }, i) => {
      return choice && choice.id !== before.players[i]!.choices[0]?.id;
    });
    if (isNew) return CHOICE_SECONDS;
    return totalBids(after) > totalBids(before) ? BID_SECONDS : 0;
  },
  timeUpAction(state, player) {
    const { choices, today } = state.players[player]!;
    // A bot makes the decisions that cost nothing, and cooks what can be cooked.
    if (choices.length > 0 || state.phase === "cook") return null;
    if (state.phase === "auction") return { type: "fold" };
    const needsPlace = state.phase === "plan" || (state.phase === "powers" && !today.place);
    return needsPlace ? { type: "go", place: "supplier", want: null } : { type: "done" };
  },
  botPace({ phase }, people) {
    if (!people) return 0.6;
    // First come, first served, so people need a fair chance to read what is for sale.
    return phase === "shop" ? 3 : 1.2;
  },
};
