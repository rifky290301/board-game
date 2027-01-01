import { describe, expect, test } from "bun:test";
import {
  CARD_PRICE,
  powerTargets,
  REOPEN_PRICE,
  type Action,
  type CardPlay,
  type GameState,
  type PlayerState,
} from "../../src/restaurant";
import { mustAct } from "../../src/restaurant/engine/game";
import { act, allDone, dish, expectError, newGame, visit } from "./helpers";

const block = (play: boolean): Action => ({ type: "choose", answer: { type: "block", play } });
const play = (state: GameState, card: CardPlay, player = 0) => act(state, player, { type: "playCard", play: card });

/** A game in the planning phase, in which the first player has one card. */
const holding = (card: CardPlay["card"], other: Partial<PlayerState> = {}, mine: Partial<PlayerState> = {}) =>
  newGame(3, { cards: [card], ...mine }, other);

describe("action cards", () => {
  test("only one a day, and only those that you have", () => {
    let state = newGame(2, { cards: ["taxes", "taxes"] });
    expectError("notYourCard", () => play(state, { card: "discount" }));
    state = play(state, { card: "taxes" });
    expect(state.players.map(({ money }) => money)).toEqual([1200, 800]);
    expect(state.cards.discard).toEqual(["taxes"]);
    expectError("oneCardPerDay", () => play(state, { card: "taxes" }));
  });

  test("some are too late once the chefs have left", () => {
    const state = visit(newGame(2, { cards: ["closure", "taxes"] }), "supplier", "supplier");
    expectError("wrongPhase", () => play(state, { card: "closure", targets: [1] }));
    expect(play(state, { card: "taxes" }).players[1]!.money).toBe(800);
  });

  test("stealing an ingredient, half of the money, a card or a point", () => {
    const target = 1;
    const other: Partial<PlayerState> = { pantry: ["beef", "egg"], money: 700, cards: ["rats"], points: 5 };
    let state = play(holding("steal", other), { card: "steal", target, ingredient: "egg" });
    expect(state.players.map(({ pantry }) => pantry)).toEqual([["egg"], ["beef"], []]);
    state = play(holding("robbery", other), { card: "robbery", target });
    expect(state.players.map(({ money }) => money)).toEqual([1300, 400, 1000]);
    state = play(holding("pickpocket", other), { card: "pickpocket", target });
    expect(state.players.map(({ cards }) => cards)).toEqual([["rats"], [], []]);
    state = play(holding("critic", other), { card: "critic", target });
    expect(state.players[1]!.points).toBe(4);
  });

  test("needs a target that makes sense", () => {
    expectError("invalidTarget", () => play(holding("robbery"), { card: "robbery", target: 0 }));
    expectError("invalidTarget", () => play(holding("robbery"), { card: "robbery", target: 5 }));
    expectError("invalidTarget", () => play(holding("steal"), { card: "steal", target: 1, ingredient: "egg" }));
    expectError("invalidTarget", () => play(holding("inspector"), { card: "inspector", targets: [1, 1] }));
    expectError("invalidTarget", () => play(holding("closure"), { card: "closure", targets: [] }));
    expectError("invalidTarget", () => play(holding("monopoly"), { card: "monopoly", ingredient: "sambal" }));
    expectError("nothingToGain", () => play(holding("jackpot", {}, { pantry: ["egg"] }), { card: "jackpot" }));
  });

  test("everyone gives up one ingredient", () => {
    const state = play(holding("monopoly", { pantry: ["egg", "egg", "beef"] }), { card: "monopoly", ingredient: "egg" });
    expect(state.players.map(({ pantry }) => pantry)).toEqual([["egg", "egg"], ["beef"], []]);
  });

  test("garbage for some, money for others", () => {
    let state = play(holding("inspector", { garbage: 3 }), { card: "inspector", targets: [1, 2] });
    expect(state.players.map(({ money }) => money)).toEqual([1300, 700, 1000]);
    state = play(holding("recycling", {}, { garbage: 4 }), { card: "recycling" });
    expect(state.players[0]).toMatchObject({ garbage: 1, money: 1300 });
    state = play(holding("spiceAudit", { pantry: ["magicSpice"] }, { pantry: ["magicSpice", "magicSpice"] }), {
      card: "spiceAudit",
    });
    expect(state.players.map(({ garbage }) => garbage)).toEqual([4, 2, 0]);
  });

  test("the victim chooses what has gone bad", () => {
    let state = play(holding("contamination", { pantry: ["beef", "egg"] }), { card: "contamination", targets: [1, 2] });
    expect(state.players.map(({ garbage }) => garbage)).toEqual([0, 1, 1]);
    expect(state.players.map(({ choices }) => choices.length)).toEqual([0, 1, 0]);
    state = act(state, 1, { type: "choose", answer: { type: "discard", ingredient: "egg" } });
    expect(state.players[1]!.pantry).toEqual(["beef"]);
  });

  test("two things of your choice from a shelf", () => {
    let state = play(holding("fridgeRaid"), { card: "fridgeRaid", market: "mystery" });
    const shelf = state.markets.mystery.draw;
    const ingredients = [shelf[0]!, shelf[5]!];
    expectError("invalidChoice", () =>
      act(state, 0, { type: "choose", answer: { type: "raid", ingredients: ["egg", "egg"] } }),
    );
    state = act(state, 0, { type: "choose", answer: { type: "raid", ingredients } });
    expect(state.players[0]!.pantry).toEqual(ingredients);
    expect(state.markets.mystery.draw).toHaveLength(shelf.length - 2);
  });

  test("a chef behind a roadblock stays home, but can still cook", () => {
    let state = holding("roadblock", { pantry: ["beef", "chilli", "onion"], recipes: { basic: "dendeng-balado", gourmet: "gudeg" } });
    state = act(state, 1, { type: "go", place: "meat", want: 0 });
    state = play(state, { card: "roadblock", targets: [1] });
    expect(mustAct(state, 1)).toBe(false);
    state = act(state, 0, { type: "go", place: "carbs", want: null });
    state = act(state, 2, { type: "go", place: "meat", want: 0 });
    expect(state.phase).toBe("shop");
    expect(state.players[1]!.today.place).toBeNull();
    expectError("notThere", () => act(state, 1, { type: "buyShelf", market: "meat" }));
    state = allDone(state);
    expect(mustAct(state, 1)).toBe(true);
  });

  test("a closed restaurant cooks only after it has paid", () => {
    const recipes = { basic: "dendeng-balado", gourmet: "gudeg" };
    let state = holding("closure", { pantry: ["beef", "chilli", "onion"], recipes });
    state = play(state, { card: "closure", targets: [1] });
    state = allDone(visit(state, "supplier", "supplier", "supplier"));
    const cook = dish({ kind: "basic", use: [["beef"], ["chilli"], ["onion"]] });
    expectError("restaurantClosed", () => act(state, 1, cook));
    state = act(state, 1, { type: "reopen" });
    expect(state.players.map(({ money }) => money)).toEqual([1000 + REOPEN_PRICE, 1000 - REOPEN_PRICE, 1000]);
    expect(act(state, 1, cook).players[1]!.points).toBe(3);
  });

  test("rats keep the others out until they have paid together, but not on the first day", () => {
    let state = play(holding("rats"), { card: "rats", market: "meat" });
    state = visit(state, "meat", ["meat", 0], "supplier");
    expectError("marketBlocked", () => act(state, 1, { type: "buyShelf", market: "meat" }));
    expectError("marketBlocked", () => act(state, 1, { type: "payRats", market: "meat", amount: 100 }));
    expect(act(state, 0, { type: "buyShelf", market: "meat" }).players[0]!.pantry).toHaveLength(1);
    state = visit(allDone(state), "supplier", "meat", "supplier");
    state = act(state, 1, { type: "payRats", market: "meat", amount: 300 });
    state = act(state, 2, { type: "payRats", market: "meat", amount: 900 });
    expect(state.players.map(({ money }) => money)).toEqual([1300, 1000, 1100]);
    expect(act(state, 1, { type: "buyShelf", market: "meat" }).players[1]!.pantry).toHaveLength(1);
  });

  test("shopping everywhere, and one thing for free", () => {
    let state = visit(play(holding("spree"), { card: "spree" }), "supplier", "supplier", "supplier");
    state = act(state, 0, { type: "buyShelf", market: "meat" });
    state = act(state, 0, { type: "buyShelf", market: "carbs" });
    expect(state.players[0]).toMatchObject({ money: 700 });
    state = holding("specialOrder");
    const item = state.markets.mystery.display[1]!;
    state = play(state, { card: "specialOrder", market: "mystery", slot: 1 });
    expect(state.players[0]).toMatchObject({ pantry: [item], money: 1000 });
  });
});

describe("blocking", () => {
  const robbery: CardPlay = { card: "robbery", target: 1 };

  test("the target decides, and everything waits for that", () => {
    const state = play(holding("robbery", { cards: ["block"] }), robbery);
    expect(state.players[1]!.money).toBe(1000);
    expect(mustAct(state, 1)).toBe(true);
    expectError("chooseFirst", () => act(state, 1, { type: "go", place: "meat", want: null }));
    const blocked = act(state, 1, block(true)).players;
    expect(blocked[1]).toMatchObject({ money: 1000, cards: [], choices: [] });
    const taken = act(state, 1, block(false)).players;
    expect(taken[1]).toMatchObject({ money: 500, cards: ["block"], choices: [] });
  });

  test("a block can be blocked, and that one too", () => {
    const start = newGame(2, { cards: ["robbery", "block"] }, { cards: ["block", "block"] });
    const first = act(play(start, robbery), 1, block(true));
    expect(first.players[0]!.choices).toHaveLength(1);
    expect(act(first, 0, block(false)).players[1]!.money).toBe(1000);
    const second = act(first, 0, block(true));
    expect(act(second, 1, block(false)).players[1]!.money).toBe(500);
    const third = act(second, 1, block(true));
    expect(third.players.map(({ money, cards }) => [money, cards.length])).toEqual([[1000, 0], [1000, 0]]);
  });

  test("a decision disappears with the card", () => {
    let state = newGame(3, { cards: ["pickpocket"] }, { cards: ["robbery"] }, { cards: ["block"] });
    state = play(state, { card: "robbery", target: 2 }, 1);
    state = play(state, { card: "pickpocket", target: 2 });
    // The only card answers the first decision, so nothing is left to steal or to block with.
    state = act(state, 2, block(true));
    expect(state.players[2]).toMatchObject({ money: 1000, choices: [], cards: [] });
  });
});

describe("powers", () => {
  const game = (chef: PlayerState["chef"], ...others: Partial<PlayerState>[]) =>
    newGame(others.length + 1, { chef }, ...others);
  const power = (state: GameState, use: Extract<Action, { type: "usePower" }>["use"]) =>
    act(state, 0, { type: "usePower", use });

  test("sending someone away", () => {
    let state = visitAll(game("evict", {}, {}), ["meat", "meat", "carbs"]);
    expect(state.phase).toBe("powers");
    expect(powerTargets(state, 0)).toEqual([1]);
    expectError("invalidTarget", () => power(state, { power: "evict", target: 2 }));
    state = power(state, { power: "evict", target: 1 });
    expectError("invalidPlace", () => act(state, 1, { type: "done" }));
    expectError("invalidPlace", () => act(state, 1, { type: "go", place: "meat", want: null }));
    state = act(state, 1, { type: "go", place: "carbs", want: 2 });
    expect(state.phase).toBe("shop");
    expect(state.players[1]!.today).toMatchObject({ place: "carbs", want: 2 });
  });

  test("changing places, but not with the same chef two days in a row", () => {
    let state = visitAll(game("swap", {}, {}), [["meat", 1], ["carbs", 3], "mystery"]);
    expect(powerTargets(state, 0)).toEqual([1]);
    state = power(state, { power: "swap", target: 1 });
    expect(state.players.map(({ today }) => [today.place, today.want])).toEqual([["carbs", 3], ["meat", 1], ["mystery", null]]);
    expect(state.players[0]!.money).toBe(900);
    state = visitAll(allDone(state), ["meat", "carbs", "garden"]);
    expect(powerTargets(state, 0)).toEqual([2]);
  });

  test("giving garbage away before shopping", () => {
    let state = newGame(2, { chef: "giveGarbage", garbage: 2 });
    state = power(state, { power: "giveGarbage", target: 1 });
    expect(state.players.map(({ garbage }) => garbage)).toEqual([1, 1]);
    expectError("noPower", () => power(state, { power: "giveGarbage", target: 1 }));
    state = allDone(visit(state, "supplier", "supplier"));
    expectError("invalidTarget", () => power(state, { power: "giveGarbage", target: 1 }));
  });

  test("taking what someone does not need, for a price", () => {
    const recipes = { basic: "dendeng-balado", gourmet: "gudeg" };
    let state = visit(game("requisition", { pantry: ["beef", "goat", "sambal"], recipes }), "supplier", "supplier");
    expectError("invalidTarget", () => power(state, { power: "requisition", target: 1, ingredient: "beef" }));
    expectError("invalidTarget", () => power(state, { power: "requisition", target: 1, ingredient: "sambal" }));
    state = power(state, { power: "requisition", target: 1, ingredient: "goat" });
    expect(state.players.map(({ money, pantry }) => [money, pantry])).toEqual([
      [900, ["goat"]],
      [1100, ["beef", "sambal"]],
    ]);
  });

  test("buying without being there", () => {
    let state = visit(game("shelfAnywhere", {}), "supplier", "supplier");
    expectError("invalidPlace", () => power(state, { power: "shelfAnywhere", market: "mystery" }));
    state = power(state, { power: "shelfAnywhere", market: "meat" });
    expect(state.players[0]).toMatchObject({ money: 800 });
    state = power(visit(game("blackMarket", {}), "meat", "supplier"), { power: "blackMarket" });
    expect(state.players[0]!.money).toBe(1000 - CARD_PRICE);
    expect(state.players[0]!.cards).toHaveLength(1);
  });

  test("neighbours pay more, except at the mystery market", () => {
    const pay = (...places: ("meat" | "mystery" | "carbs")[]) => {
      const state = visit(game("surcharge", {}), ...places);
      return 1000 - act(state, 1, { type: "buyShelf", market: places[1]! }).players[1]!.money;
    };
    expect(pay("meat", "meat")).toBe(300);
    expect(pay("carbs", "meat")).toBe(200);
    expect(pay("mystery", "mystery")).toBe(300);
  });

  test("a toll before shopping, and less when there are many chefs", () => {
    const money = (players: number) =>
      visit(game("toll", ...Array(players - 1).fill({})), ...Array(players).fill("meat")).players.map((p) => p.money);
    expect(money(3)).toEqual([1400, 800, 800]);
    expect(money(5)).toEqual([1400, 900, 900, 900, 900]);
  });

  test("the toll can be blocked", () => {
    const state = visit(game("toll", { cards: ["block"] }), "meat", "meat");
    expect(state.phase).toBe("powers");
    const next = act(state, 1, block(true));
    expect(next.phase).toBe("shop");
    expect(next.players[1]!.money).toBe(1000);
  });

  test("keeping the display", () => {
    const state = visit(game("blockCounters", {}), ["meat", 1], ["meat", 1]);
    // Nobody can compete for it, so there is no auction.
    expect(state.phase).toBe("shop");
    expectError("marketBlocked", () => act(state, 1, { type: "buy", market: "meat", slot: 0 }));
    expect(act(state, 1, { type: "buyShelf", market: "meat" }).players[1]!.pantry).toHaveLength(1);
  });

  test("a free piece of meat, once a day", () => {
    let state = visit(game("butcher", {}), "meat", "supplier");
    state = act(state, 0, { type: "buyShelf", market: "meat" });
    state = act(state, 0, { type: "buyShelf", market: "meat" });
    expect(state.players[0]!.pantry).toHaveLength(3);
    expect(state.players[0]!.money).toBe(600);
  });
});

/** Like `visit`, but stops as soon as someone can use a power. */
function visitAll(state: GameState, plans: ("meat" | "carbs" | "mystery" | "garden" | ["meat" | "carbs", number])[]): GameState {
  plans.forEach((plan, player) => {
    const [place, want] = Array.isArray(plan) ? plan : [plan, null];
    state = act(state, player, { type: "go", place, want });
  });
  return state;
}
