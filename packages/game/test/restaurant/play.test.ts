import { describe, expect, test } from "bun:test";
import { BOT_LEVELS, GameError } from "../../src/core/game";
import { seededRng, type Rng } from "../../src/core/rng";
import {
  ACTION_CARDS,
  bestUse,
  CHEF_IDS,
  DISH_CARDS,
  getRecipe,
  INGREDIENTS,
  MARKETS,
  RECIPE_KINDS,
  RESTAURANTS,
  UPGRADES,
  DAILY_INCOME,
  type Action,
  type Chef,
  type Cuisine,
  type GameState,
  type Ingredient,
  type PowerUse,
} from "../../src/restaurant";
import { restaurantGame as game } from "../../src/restaurant/module";
import { bundle, expectError, inventory, newGame, optionsOf } from "./helpers";

/** Something that a player might try; most of it is not allowed. */
function randomAction(state: GameState, player: number, rng: Rng): Action {
  const pick = <T>(items: readonly T[]): T => items[Math.floor(rng() * items.length)]!;
  const some = <T>(items: readonly T[], chance = 0.4): T[] => items.filter(() => rng() < chance);
  const me = state.players[player]!;
  const [choice] = me.choices;
  if (choice) {
    // A bot answers it, or the simplest answer, which must always work.
    if (choice.type === "block") return { type: "choose", id: choice.id, answer: { type: "block", play: rng() < 0.6 } };
    return rng() < 0.5
      ? game.fallbackActions(state, player)[0]!
      : game.chooseBotAction(game.viewFor(state, player), "easy", rng);
  }
  const target = rng() < 0.1 ? player : pick(state.players.flatMap((_, i) => (i === player ? [] : [i])));
  const them = state.players[target]!;
  const ingredient = pick(them.pantry.length > 0 && rng() < 0.7 ? them.pantry : INGREDIENTS);
  const market = pick(MARKETS);
  const here = me.today.place && me.today.place !== "supplier" && rng() < 0.8 ? me.today.place : market;
  const slot = pick([0, 1, 2, 3]);

  const tries: (() => Action)[] = [
    () => ({ type: "go", place: pick([...MARKETS, "supplier"]), want: rng() < 0.6 ? slot : null }),
    () => ({ type: "done" }),
    () => ({ type: "fold" }),
    () => ({ type: "bid", money: Math.floor((rng() * me.money) / 100) * 100, garbage: 0 }),
    () => ({ type: "bid", money: me.money, garbage: pick([0, 1, 2]) }),
    () => ({ type: "buy", market: here, slot }),
    () => ({ type: "buyShelf", market: here }),
    () => pick<Action>([{ type: "buyCard" }, { type: "sellCoffee" }, { type: "reopen" }]),
    () => ({ type: "buyUpgrade", upgrade: pick(UPGRADES) }),
    () => ({ type: "dump", count: pick([1, 2, 3]) }),
    () => ({ type: "payRats", market, amount: pick([100, 300, 500]) }),
    () => {
      const power = me.chef as PowerUse["power"];
      return { type: "usePower", use: { power, target, ingredient, market } as PowerUse };
    },
    () => {
      const card = pick(me.cards.length > 0 ? me.cards : ACTION_CARDS);
      const targets = some(state.players.map((_, i) => i)).filter((i) => i !== player);
      const play = { card, target, targets, ingredient, market, slot };
      return { type: "playCard", play } as unknown as Action;
    },
    () => ({
      type: "offer",
      to: rng() < 0.5 ? null : target,
      give: bundle({
        money: pick([0, 100]),
        garbage: pick([0, 0, 1]),
        ingredients: some(me.pantry, 0.2),
        recipes: rng() < 0.2 ? [me.recipes.basic!] : [],
        upgrades: some(me.upgrades, 0.1),
        cards: some(me.cards, 0.1),
      }),
      take: bundle({
        money: pick([0, 100]),
        ingredients: some(them.pantry, 0.2),
        recipes: rng() < 0.2 ? [them.recipes.basic!] : [],
      }),
    }),
    () => ({ type: "accept", offerId: pick(state.offers)?.id ?? 0 }),
    () => ({ type: "withdraw", offerId: pick(state.offers)?.id ?? 0 }),
    () => {
      const kind = pick(RECIPE_KINDS);
      const card = DISH_CARDS.find((c) => me.cards.includes(c)) ?? (rng() < 0.1 ? pick(DISH_CARDS) : null);
      const { use } = bestUse(me, getRecipe(me.recipes[kind]!), card === "vegan");
      const complete = use.filter((cards): cards is Ingredient[] => cards !== null);
      return {
        type: "cook",
        dish: {
          kind,
          use: complete,
          boost: rng() < 0.3,
          card,
          keep: rng() < 0.3 ? (complete[0]?.[0] ?? null) : null,
          spoil: rng() < 0.3 ? { target, ingredient } : null,
        },
      };
    },
  ];
  return pick(tries)();
}

function check(state: GameState, all: ReturnType<typeof inventory>) {
  expect(inventory(state)).toEqual(all);
  for (const me of state.players) {
    for (const n of [me.money, me.garbage, me.freshGarbage, me.points]) expect(n).toBeGreaterThanOrEqual(0);
    expect(me.money % 100).toBe(0);
    expect(new Set(me.upgrades).size).toBe(me.upgrades.length);
  }
  if (state.phase === "finished") return;
  // Otherwise nothing would ever happen again.
  expect(state.players.some((_, i) => game.mustAct(state, i))).toBe(true);
}

describe("whole games", () => {
  test("random play: nothing gets lost, nobody gets stuck, and everything happens", () => {
    const seen = { action: new Set<string>(), card: new Set<string>(), power: new Set<string>(), choice: new Set<string>() };
    for (let seed = 0; seed < 24; seed++) {
      const rng = seededRng(seed + 100);
      let state = game.create({}, 2 + (seed % 5), rng);
      const all = inventory(state);
      for (let step = 0; step < 6000 && state.phase !== "finished"; step++) {
        const player = Math.floor(rng() * state.players.length);
        const action = randomAction(state, player, rng);
        // Rooms refuse these before they get to the rules.
        if (!game.action.safeParse(action).success) continue;
        const before = JSON.stringify(state);
        try {
          state = game.apply(state, player, action, rng);
        } catch (error) {
          // An illegal action must be refused on purpose and change nothing.
          if (!(error instanceof GameError)) throw error;
          if (JSON.stringify(state) !== before) throw new Error("A refused action changed the state");
          continue;
        }
        seen.action.add(action.type);
        if (action.type === "usePower") seen.power.add(action.use.power);
        if (action.type === "playCard") seen.card.add(action.play.card);
        if (action.type === "cook" && action.dish.card) seen.card.add(action.dish.card);
        if (action.type === "choose") seen.choice.add(action.answer.type);
        check(state, all);
      }
      expect(state.day).toBeGreaterThan(3);
    }
    expect([...seen.card, "block"].sort()).toEqual([...ACTION_CARDS].sort());
    expect(seen.power.size).toBe(6);
    expect(seen.choice.size).toBe(8);
    expect(seen.action.size).toBe(19);
  });

  test("the simplest moves always work, as long as it takes", () => {
    const rng = seededRng(5);
    let state = game.create({}, 4, rng);
    for (let step = 0; step < 1000; step++) {
      const player = state.players.findIndex((_, i) => game.mustAct(state, i));
      const moves = game.fallbackActions(state, player).flatMap((action) => {
        try {
          return [game.apply(state, player, action, rng)];
        } catch {
          return [];
        }
      });
      expect(moves.length).toBeGreaterThan(0);
      state = moves[0]!;
    }
    expect(state.day).toBeGreaterThan(50);
  });

  test.each([...BOT_LEVELS])("%s bots finish with actions that a client could send", (level) => {
    const rng = seededRng(3);
    for (let players = 2; players <= 6; players++) {
      let state = game.create({}, players, rng);
      const all = inventory(state);
      while (state.phase !== "finished") {
        const player = state.players.findIndex((_, i) => game.mustAct(state, i));
        const action = game.chooseBotAction(game.viewFor(state, player), level, rng);
        expect(game.action.safeParse(action)).toEqual({ success: true, data: action });
        state = game.apply(state, player, action, rng);
        expect(state.day).toBeLessThan(60);
      }
      check(state, all);
      expect(state.results![0]!.points).toBeGreaterThanOrEqual(20);
    }
  });

  test("bots can handle every chef and every restaurant", () => {
    const rng = seededRng(9);
    CHEF_IDS.forEach((chef, i) => {
      const cuisines = Object.keys(RESTAURANTS) as Cuisine[];
      const cuisine = cuisines[i % cuisines.length]!;
      let state = newGame(2, { chef, cuisine, money: 300 }, { money: 300 });
      while (state.phase !== "finished") {
        const player = state.players.findIndex((_, j) => game.mustAct(state, j));
        state = game.apply(state, player, game.chooseBotAction(game.viewFor(state, player), "hard", rng), rng);
      }
      expect(state.results).not.toBeNull();
    });
  });
});

describe("choosing a chef", () => {
  const choose = (state: GameState, player: number, chef: Chef) =>
    game.apply(state, player, { type: "choose", id: state.players[player]!.choices[0]!.id, answer: { type: "chef", chef } }, seededRng(1));

  test("everyone gets two different chefs, even at a full table", () => {
    const state = game.create({}, 6, seededRng(1));
    expect(state).toMatchObject({ phase: "chefs", day: 0 });
    const options = state.players.map((_, i) => optionsOf(state, i));
    expect(options.every((chefs) => chefs.length === 2)).toBe(true);
    expect(options.flat().sort()).toEqual([...CHEF_IDS].sort());
  });

  test("the first day starts once everyone has a chef, and not before", () => {
    let state = game.create({}, 3, seededRng(1));
    const picks = state.players.map((_, i) => optionsOf(state, i)[1]!);
    expectError("invalidChoice", () => choose(state, 0, optionsOf(state, 1)[0]!));
    expectError("chooseFirst", () => game.apply(state, 0, { type: "go", place: "meat", want: 0 }, seededRng(1)));
    state = choose(state, 0, picks[0]!);
    expectError("wrongPhase", () => game.apply(state, 0, { type: "go", place: "meat", want: 0 }, seededRng(1)));
    expect(state.players.map((_, i) => game.mustAct(state, i))).toEqual([false, true, true]);
    state = choose(choose(state, 2, picks[2]!), 1, picks[1]!);
    expect(state).toMatchObject({ phase: "plan", day: 1 });
    expect(state.players.map(({ chef }) => chef)).toEqual(picks);
    expect(state.players.every(({ money }) => money === DAILY_INCOME)).toBe(true);
  });

  test("the others only see it when everyone has chosen", () => {
    let state = game.create({}, 2, seededRng(1));
    const [mine, theirs] = [optionsOf(state, 0)[0]!, optionsOf(state, 1)[0]!];
    state = choose(state, 0, mine);
    expect(game.viewFor(state, 0).players[0]!.chef).toBe(mine);
    const view = game.viewFor(state, 1);
    expect(view.players[0]).toMatchObject({ chef: null, choosing: false });
    expect(JSON.stringify(view)).not.toContain(mine);
    state = choose(state, 1, theirs);
    expect(game.viewFor(state, 1).players.map(({ chef }) => chef)).toEqual([mine, theirs]);
    expect(state.log.slice(0, 2)).toMatchObject([
      { type: "chef", player: 0, chef: mine },
      { type: "chef", player: 1, chef: theirs },
    ]);
  });

  test("good bots take a chef whose power works by itself", () => {
    const state = newGame(2);
    state.phase = "chefs";
    state.players[0]!.choices = [{ type: "chef", id: 1, options: ["swap", "butcher"] }];
    for (let seed = 0; seed < 20; seed++) {
      const action = game.chooseBotAction(game.viewFor(state, 0), "hard", seededRng(seed));
      expect(action).toMatchObject({ answer: { type: "chef", chef: "butcher" } });
    }
  });
});

describe("what players can see", () => {
  test("no secrets of others, and nothing about what comes next", () => {
    const rng = seededRng(2);
    let state = newGame(3);
    state.players[1]!.cards = ["critic", "block"];
    state = game.apply(state, 1, { type: "go", place: "meat", want: 0 }, rng);
    const view = game.viewFor(state, 0);
    expect(view.players[1]).toMatchObject({ cardCount: 2, planned: true });
    for (const secret of ["cards", "plan", "choices"]) expect(view.players[1]).not.toHaveProperty(secret);
    for (const secret of ["recipes", "cards", "nextId"]) expect(view).not.toHaveProperty(secret);
    for (const market of MARKETS) expect(view.markets[market]).not.toHaveProperty("draw");
    expect(JSON.stringify(view)).not.toContain("critic");
    expect(game.viewFor(state, 1).you).toMatchObject({ cards: ["critic", "block"], plan: { place: "meat" } });
  });

  test("an offer to one chef is only for the two of them", () => {
    const rng = seededRng(4);
    let state = newGame(3);
    for (const i of [0, 1, 2]) state = game.apply(state, i, { type: "go", place: "supplier", want: null }, rng);
    while (state.phase !== "shop") {
      const player = state.players.findIndex((_, i) => game.mustAct(state, i));
      state = game.apply(state, player, { type: "done" }, rng);
    }
    const give = bundle({ money: 100 });
    state = game.apply(state, 0, { type: "offer", to: 1, give, take: bundle() }, rng);
    expect([0, 1, 2].map((i) => game.viewFor(state, i).offers.length)).toEqual([1, 1, 0]);
  });

  test("only the chef who searches a shelf sees what is on it", () => {
    const rng = seededRng(6);
    let state = newGame(2, { cards: ["fridgeRaid"] });
    state = game.apply(state, 0, { type: "playCard", play: { card: "fridgeRaid", market: "meat" } }, rng);
    expect(game.viewFor(state, 0).you.raid).toHaveLength(state.markets.meat.draw.length);
    expect(game.viewFor(state, 1).you.raid).toEqual([]);
    expect(game.viewFor(state, 1).players[0]!.choosing).toBe(true);
  });

  test("messages with the wrong form are refused", () => {
    const refused = [
      null,
      { type: "bid", money: 250, garbage: 0 },
      { type: "bid", money: -100, garbage: 0 },
      { type: "go", place: "moon", want: null },
      { type: "buy", market: "meat", slot: 1.5 },
      { type: "offer", to: 1, give: bundle({ money: -500 }), take: bundle() },
      { type: "playCard", play: { card: "block" } },
    ];
    for (const message of refused) expect(game.action.safeParse(message).success).toBe(false);
  });
});
