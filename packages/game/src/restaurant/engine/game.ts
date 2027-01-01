import { shuffle, type Rng } from "../../core/rng";
import { ACTION_CARDS, CARD_COUNTS } from "../data/cards";
import { CHEF_IDS } from "../data/chefs";
import { COPIES, MARKET_INFO, MARKETS, stockOf, type Ingredient, type Market } from "../data/ingredients";
import { CUISINES, getRecipe, RECIPE_KINDS, RECIPES } from "../data/recipes";
import type { Action, GameState, GameView, Phase, Plan, PlayerResult, PlayerState, Today } from "../types";
import { bid, fold, settleWishes } from "./auction";
import { acceptOffer, makeOffer, withdrawOffer } from "./barter";
import { playCard } from "./cards";
import { RuleError } from "./error";
import { choose, cook, settleChoices } from "./kitchen";
import {
  buyCard,
  buyFromDisplay,
  buyFromShelf,
  buyUpgrade,
  dumpGarbage,
  payRats,
  reopen,
  sellCoffee,
  usePower,
} from "./shop";
import { addChoice, log } from "./state";
import { aim } from "./strikes";
import { CHEF_OPTIONS, couldCook, incomeOf, MAX_PLAYERS, MIN_PLAYERS, powerTargets, WINNING_POINTS } from "./table";

export function createGame({ playerCount, rng }: { playerCount: number; rng: Rng }): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Unsupported player count: ${playerCount}`);
  }
  const markets = Object.fromEntries(
    MARKETS.map((market) => {
      const cards = stockOf(market).flatMap((item) => Array<Ingredient>(COPIES).fill(item));
      return [market, { display: [], draw: shuffle(cards, rng), discard: [] }];
    }),
  ) as unknown as GameState["markets"];
  const recipes = Object.fromEntries(
    RECIPE_KINDS.map((kind) => {
      const ids = RECIPES.filter((recipe) => recipe.kind === kind).map(({ id }) => id);
      return [kind, { draw: shuffle(ids, rng), discard: [] }];
    }),
  ) as unknown as GameState["recipes"];
  const cards = {
    draw: shuffle(ACTION_CARDS.flatMap((card) => Array(CARD_COUNTS[card]).fill(card)), rng),
    discard: [],
  };
  const cuisines = shuffle(CUISINES, rng);
  const chefs = shuffle(CHEF_IDS, rng);

  const players = Array.from({ length: playerCount }, (_, i): PlayerState => ({
    cuisine: cuisines[i]!,
    chef: null,
    money: 0,
    points: 0,
    garbage: 0,
    freshGarbage: 0,
    level: 0,
    pantry: MARKETS.filter((market) => market !== "mystery").map((market) => markets[market].draw.pop()!),
    recipes: { basic: recipes.basic.draw.pop()!, gourmet: recipes.gourmet.draw.pop()! },
    upgrades: [],
    cooked: [],
    lastTarget: null,
    today: newDay(),
    plan: null,
    cards: [cards.draw.pop()!],
    choices: [],
  }));

  const state: GameState = {
    phase: "chefs",
    day: 0,
    turn: 1,
    players,
    markets,
    recipes,
    cards,
    rats: {},
    auctions: [],
    offers: [],
    tolled: false,
    nextId: 1,
    log: [],
    results: null,
  };
  for (const market of MARKETS) fillDisplay(state, market, rng);
  // The chefs that nobody chooses stay out of this game.
  for (const me of players) addChoice(state, me, { type: "chef", options: chefs.splice(0, CHEF_OPTIONS) });
  return state;
}

function newDay(): Today {
  return {
    place: null,
    want: null,
    evictedFrom: null,
    roadblocked: false,
    closedBy: null,
    powerUsed: false,
    cardPlayed: false,
    discount: false,
    spree: false,
    gotFreeMeat: false,
    cooked: [],
    ready: false,
  };
}

/** Applies one action and returns the new state. Throws RuleError when it is illegal. */
export function applyAction(state: GameState, player: number, action: Action, rng: Rng): GameState {
  const next = structuredClone(state);
  const me = next.players[player];
  if (!me) throw new Error(`No player ${player}`);
  if (next.phase === "finished") throw new RuleError("gameFinished");
  if (action.type === "choose") {
    choose(next, player, action.id, action.answer, rng);
  } else {
    if (me.choices.length > 0) throw new RuleError("chooseFirst");
    perform(next, player, action, rng);
  }
  advance(next, rng);
  return next;
}

function perform(state: GameState, player: number, action: Exclude<Action, { type: "choose" }>, rng: Rng) {
  const me = state.players[player]!;
  const during = (...phases: Phase[]) => {
    if (!phases.includes(state.phase)) throw new RuleError("wrongPhase");
  };

  switch (action.type) {
    case "go":
      during("plan", "powers");
      go(state, player, { place: action.place, want: action.want });
      break;
    case "usePower":
      during("plan", "powers", "shop");
      usePower(state, player, action.use, rng);
      break;
    case "playCard":
      playCard(state, player, action.play, rng);
      break;
    case "bid":
      during("auction");
      bid(state, player, action.money, action.garbage);
      break;
    case "fold":
      during("auction");
      fold(state, player);
      break;
    case "buy":
      during("shop");
      buyFromDisplay(state, player, action.market, action.slot);
      break;
    case "buyShelf":
      during("shop");
      buyFromShelf(state, player, action.market);
      break;
    case "buyCard":
      during("shop");
      buyCard(state, player, rng);
      break;
    case "buyUpgrade":
      during("shop");
      buyUpgrade(state, player, action.upgrade);
      break;
    case "sellCoffee":
      during("shop");
      sellCoffee(state, player);
      break;
    case "dump":
      during("shop");
      dumpGarbage(state, player, action.count);
      break;
    case "payRats":
      during("shop");
      payRats(state, player, action.market, action.amount);
      break;
    case "reopen":
      during("shop", "cook");
      reopen(state, player);
      break;
    case "offer":
      during("shop");
      makeOffer(state, player, action.to, action.give, action.take);
      break;
    case "accept":
      during("shop");
      acceptOffer(state, player, action.offerId);
      break;
    case "withdraw":
      during("shop");
      withdrawOffer(state, player, action.offerId);
      break;
    case "cook":
      during("cook");
      cook(state, player, action.dish, rng);
      break;
    case "done":
      during("powers", "shop", "cook");
      if (isAway(state, player)) throw new RuleError("invalidPlace");
      me.today.ready = true;
      // That is also the answer to whoever is waiting for one.
      state.offers = state.offers.filter(({ to }) => to !== player);
      // Whatever was held for this chef is free for the others now.
      me.today.want = null;
      break;
  }
}

/** Whether a chef was sent away from a market and has to go somewhere else. */
function isAway(state: GameState, player: number): boolean {
  const { place, roadblocked } = state.players[player]!.today;
  return state.phase === "powers" && place === null && !roadblocked;
}

function go(state: GameState, player: number, plan: Plan) {
  const me = state.players[player]!;
  const { place, want } = plan;
  if (state.phase === "plan" ? me.today.roadblocked || me.plan : !isAway(state, player)) {
    throw new RuleError("alreadyDone");
  }
  if (place === me.today.evictedFrom) throw new RuleError("invalidPlace");
  if (want !== null && (place === "supplier" || !state.markets[place].display[want])) {
    throw new RuleError("invalidPlace");
  }
  if (state.phase === "plan") me.plan = plan;
  else Object.assign(me.today, plan);
}

// ---------------------------------------------------------------- phases

/** Goes on to the next phase for as long as there is nobody to wait for. */
function advance(state: GameState, rng: Rng) {
  while (state.phase !== "finished") {
    settleChoices(state, rng);
    if (state.players.some((_, i) => mustAct(state, i))) return;

    switch (state.phase) {
      case "chefs":
        state.players.forEach(({ chef }, player) => log(state, { type: "chef", player, chef: chef! }));
        startDay(state);
        break;
      case "plan":
        for (const me of state.players) {
          if (me.plan) Object.assign(me.today, me.plan);
          me.plan = null;
        }
        enter(state, "powers");
        break;
      case "powers":
        if (!state.tolled) {
          // This can start a decision, so the phase is not over yet.
          state.tolled = true;
          collectToll(state, rng);
          break;
        }
        settleWishes(state);
        enter(state, "auction");
        break;
      case "auction":
        enter(state, "shop");
        break;
      case "shop":
        state.offers = [];
        enter(state, "cook");
        break;
      case "cook":
        endDay(state, rng);
        break;
    }
  }
}

function enter(state: GameState, phase: Phase) {
  state.phase = phase;
  state.turn++;
  for (const { today } of state.players) today.ready = false;
}

export function mustAct(state: GameState, player: number): boolean {
  const { plan, choices, today, cards, ...me } = state.players[player]!;
  if (choices.length > 0) return true;
  switch (state.phase) {
    case "chefs":
    case "finished":
      return false;
    case "plan":
      return !plan && !today.roadblocked;
    case "powers":
      if (isAway(state, player)) return true;
      return !today.ready && powerTargets(state, player).length > 0;
    case "auction":
      return state.auctions.some(
        ({ bidders, high }) => bidders.includes(player) && high?.player !== player,
      );
    case "shop":
      // An offer to one chef needs an answer, even from a chef who was done.
      return !today.ready || state.offers.some(({ to }) => to === player);
    case "cook":
      return !today.ready && couldCook({ ...me, today }, cards.includes("vegan"));
  }
}

function collectToll(state: GameState, rng: Rng) {
  const collector = state.players.findIndex(({ chef }) => chef === "toll");
  const place = state.players[collector]?.today.place;
  if (!place || place === "supplier" || place === "mystery") return;
  const amount = state.players.length >= 5 ? 100 : 200;
  state.players.forEach(({ today }, i) => {
    if (i !== collector && today.place === place) aim(state, collector, i, { type: "toll", amount }, rng);
  });
}

function startDay(state: GameState) {
  state.day++;
  state.tolled = false;
  for (const me of state.players) {
    me.today = newDay();
    me.money += incomeOf(me);
  }
  enter(state, "plan");
  log(state, { type: "day", day: state.day });
}

function endDay(state: GameState, rng: Rng) {
  for (const me of state.players) {
    me.garbage += me.freshGarbage;
    me.freshGarbage = 0;
  }
  if (state.players.some(({ points }) => points >= WINNING_POINTS)) {
    state.results = rank(state);
    enter(state, "finished");
    return;
  }
  for (const market of MARKETS) restock(state, market, rng);
  startDay(state);
}

/** Most points wins, then most gourmet dishes, then most money. */
function rank(state: GameState): PlayerResult[] {
  const results = state.players.map(({ points, cooked, money }, player) => {
    const gourmet = cooked.filter(({ recipeId }) => getRecipe(recipeId).kind === "gourmet").length;
    return { player, rank: 0, points, gourmet, basic: cooked.length - gourmet, money };
  });
  const compare = (a: PlayerResult, b: PlayerResult) =>
    b.points - a.points || b.gourmet - a.gourmet || b.money - a.money;
  results.sort(compare);
  results.forEach((result, i) => {
    const above = results[i - 1];
    result.rank = above && compare(above, result) === 0 ? above.rank : i + 1;
  });
  return results;
}

/** The last thing on display expires, the others move up, and new ones come from the shelf. */
function restock(state: GameState, market: Market, rng: Rng) {
  const stall = state.markets[market];
  const expired = stall.display.pop();
  if (expired) stall.discard.push(expired);
  stall.display = stall.display.filter((item) => item !== null);
  fillDisplay(state, market, rng);
}

function fillDisplay(state: GameState, market: Market, rng: Rng) {
  const stall = state.markets[market];
  while (stall.display.length < MARKET_INFO[market].slots) {
    if (stall.draw.length === 0) {
      stall.draw = shuffle(stall.discard, rng);
      stall.discard = [];
    }
    stall.display.unshift(stall.draw.pop() ?? null);
  }
  // The shelf is only refilled between two days, so it should not start one empty.
  if (stall.draw.length === 0) {
    stall.draw = shuffle(stall.discard, rng);
    stall.discard = [];
  }
}

// ---------------------------------------------------------------- views

export function viewFor(state: GameState, player: number): GameView {
  const { plan, cards, choices } = state.players[player]!;
  const choice = choices[0] ?? null;
  return {
    phase: state.phase,
    day: state.day,
    turn: state.turn,
    rats: state.rats,
    auctions: state.auctions,
    offers: state.offers.filter(({ from, to }) => to === null || to === player || from === player),
    log: state.log,
    results: state.results,
    players: state.players.map(({ plan, cards, choices, ...rest }, i) => ({
      ...rest,
      chef: state.phase === "chefs" && i !== player ? null : rest.chef,
      cardCount: cards.length,
      planned: plan !== null,
      choosing: choices.length > 0,
    })),
    markets: Object.fromEntries(
      MARKETS.map((market) => {
        const { display, draw, discard } = state.markets[market];
        return [market, { display, shelfCount: draw.length, discard }];
      }),
    ) as unknown as GameView["markets"],
    you: {
      index: player,
      plan,
      cards,
      choice,
      raid: choice?.type === "raid" ? [...state.markets[choice.market].draw].sort() : [],
    },
  };
}

