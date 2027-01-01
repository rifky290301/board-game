import { describe, expect, test } from "bun:test";
import { DAILY_INCOME, ingredientPrice, MARKETS, type Market } from "../../src/restaurant";
import { mustAct } from "../../src/restaurant/engine/game";
import { act, allDone, bundle, expectError, newGame, visit } from "./helpers";

describe("planning", () => {
  test("plans stay secret until everyone has one", () => {
    let state = newGame(2);
    state = act(state, 0, { type: "go", place: "meat", want: 1 });
    expect(state.phase).toBe("plan");
    expect(state.players[0]!.today.place).toBeNull();
    expect(mustAct(state, 0)).toBe(false);
    expectError("alreadyDone", () => act(state, 0, { type: "go", place: "carbs", want: 0 }));
    state = act(state, 1, { type: "go", place: "supplier", want: null });
    expect(state.phase).not.toBe("plan");
    expect(state.players.map(({ today }) => today.place)).toEqual(["meat", "supplier"]);
  });

  test("a wish must be something on display", () => {
    const state = newGame(2);
    expectError("invalidPlace", () => act(state, 0, { type: "go", place: "supplier", want: 0 }));
    expectError("invalidPlace", () => act(state, 0, { type: "go", place: "prepared", want: 4 }));
  });

  test("every day brings income, and more with advertising", () => {
    let state = newGame(2, { money: 0, upgrades: ["ads", "celebrity"] }, { money: 0 });
    state = allDone(visit(state, "supplier", "supplier"));
    expect(state).toMatchObject({ phase: "plan", day: 2 });
    expect(state.players.map(({ money }) => money)).toEqual([DAILY_INCOME + 200, DAILY_INCOME]);
  });
});

describe("markets", () => {
  test("buying from the display and from the shelf", () => {
    let state = visit(newGame(2), "meat", "supplier");
    const { display, draw } = state.markets.meat;
    const [item, top] = [display[2]!, draw.at(-1)!];
    state = act(state, 0, { type: "buy", market: "meat", slot: 2 });
    state = act(state, 0, { type: "buyShelf", market: "meat" });
    expect(state.players[0]).toMatchObject({ pantry: [item, top], money: 600 });
    expect(state.markets.meat.display[2]).toBeNull();
    expectError("soldOut", () => act(state, 0, { type: "buy", market: "meat", slot: 2 }));
    expectError("notThere", () => act(state, 0, { type: "buyShelf", market: "carbs" }));
    expectError("notThere", () => act(state, 0, { type: "buyCard" }));
  });

  test("nobody can buy without money", () => {
    const state = visit(newGame(2, { money: 200 }), "mystery", "supplier");
    expectError("notEnoughMoney", () => act(state, 0, { type: "buyShelf", market: "mystery" }));
  });

  test("a wish is held until its owner is done", () => {
    let state = visit(newGame(2), ["carbs", 1], "carbs");
    expectError("reserved", () => act(state, 1, { type: "buy", market: "carbs", slot: 1 }));
    state = act(state, 0, { type: "done" });
    state = act(state, 1, { type: "buy", market: "carbs", slot: 1 });
    expect(state.players[1]!.pantry).toHaveLength(1);
  });

  test("at the end of the day the last thing on display expires and the rest moves up", () => {
    let state = visit(newGame(2), "carbs", "supplier");
    const [a, b, , d] = state.markets.carbs.display;
    const top = state.markets.carbs.draw.slice(-2).reverse();
    state = act(state, 0, { type: "buy", market: "carbs", slot: 2 });
    state = allDone(state);
    expect(state.day).toBe(2);
    expect(state.markets.carbs.display).toEqual([top[1]!, top[0]!, a!, b!]);
    expect(state.markets.carbs.discard).toEqual([d!]);
  });

  test("every market opens four ingredients, and fills up again at the end of the day", () => {
    let state = visit(newGame(2), "mystery", "prepared");
    for (const market of MARKETS) expect(state.markets[market].display).toHaveLength(4);
    state = act(state, 0, { type: "buy", market: "mystery", slot: 0 });
    state = act(state, 1, { type: "buy", market: "prepared", slot: 0 });
    state = allDone(state);
    for (const market of MARKETS) {
      expect(state.markets[market].display).toHaveLength(4);
      expect(state.markets[market].display).not.toContain(null);
    }
  });

  test("an empty shelf is filled with what was thrown away", () => {
    const state = visit(newGame(2), "supplier", "supplier");
    const stall = state.markets.carbs;
    stall.discard = stall.draw.splice(0);
    const next = allDone(state).markets.carbs;
    expect(next.display).not.toContain(null);
    expect(next.draw.length).toBeGreaterThan(0);
    expect(next.discard).toEqual([]);
  });
});

describe("auctions", () => {
  const clash = (...money: number[]) =>
    visit(newGame(money.length, ...money.map((amount) => ({ money: amount }))), ...money.map((): [Market, number] => ["meat", 0]));

  test("the highest bidder pays, and the others can still buy something else", () => {
    let state = clash(1000, 1000);
    const wanted = state.markets.meat.display[0]!;
    expect(state.phase).toBe("auction");
    expectError("bidTooLow", () => act(state, 0, { type: "bid", money: 100, garbage: 0 }));
    state = act(state, 0, { type: "bid", money: 200, garbage: 0 });
    expect([0, 1].map((i) => mustAct(state, i))).toEqual([false, true]);
    expectError("bidTooLow", () => act(state, 1, { type: "bid", money: 200, garbage: 0 }));
    state = act(state, 1, { type: "bid", money: 500, garbage: 0 });
    state = act(state, 0, { type: "fold" });
    expect(state.phase).toBe("shop");
    expect(state.players[1]).toMatchObject({ money: 500, pantry: [wanted] });
    state = act(state, 0, { type: "buy", market: "meat", slot: 1 });
    expect(state.players[0]!.pantry).toHaveLength(1);
  });

  test("whoever is left without a bid pays the market price", () => {
    let state = clash(1000, 1000, 1000);
    state = act(state, 0, { type: "fold" });
    state = act(state, 2, { type: "fold" });
    expect(state.players[1]).toMatchObject({ money: 800 });
    expect(state.phase).toBe("shop");
  });

  test("garbage breaks a tie between chefs who bid everything", () => {
    let state = clash(400, 400);
    expectError("notEnoughMoney", () => act(state, 0, { type: "bid", money: 500, garbage: 0 }));
    state = act(state, 0, { type: "bid", money: 400, garbage: 0 });
    state = act(state, 1, { type: "bid", money: 400, garbage: 2 });
    expectError("bidTooLow", () => act(state, 0, { type: "bid", money: 400, garbage: 2 }));
    state = act(state, 0, { type: "fold" });
    expect(state.players[1]).toMatchObject({ money: 0, garbage: 2 });
  });

  test("without the money for it there is no auction", () => {
    const state = clash(100, 1000);
    expect(state.phase).toBe("shop");
    expect(state.players.map(({ today }) => today.want)).toEqual([null, 0]);
  });
});

describe("the supplier", () => {
  test("sells cards and upgrades, and takes garbage and coffee", () => {
    let state = newGame(2, { garbage: 3, pantry: ["luwakCoffee"], money: 1200 });
    state = visit(state, "supplier", "supplier");
    state = act(state, 0, { type: "buyCard" });
    state = act(state, 0, { type: "buyUpgrade", upgrade: "ads" });
    expectError("ownsUpgrade", () => act(state, 0, { type: "buyUpgrade", upgrade: "ads" }));
    state = act(state, 0, { type: "dump", count: 2 });
    expectError("nothingToGain", () => act(state, 0, { type: "dump", count: 2 }));
    state = act(state, 0, { type: "sellCoffee" });
    expect(state.players[0]).toMatchObject({ money: 800, garbage: 1, upgrades: ["ads"], pantry: [] });
    expect(state.players[0]!.cards).toHaveLength(1);
  });
});

describe("barter", () => {
  const start = () =>
    visit(
      newGame(3, { pantry: ["beef", "beef"], cards: ["steal"] }, { pantry: ["egg"], garbage: 2 }),
      "supplier",
      "carbs",
      "meat",
    );

  test("an offer changes hands when someone accepts it", () => {
    let state = start();
    const give = bundle({ ingredients: ["beef"], cards: ["steal"] });
    const take = bundle({ ingredients: ["egg"], money: 300 });
    state = act(state, 0, { type: "offer", to: 1, give, take });
    const { id } = state.offers[0]!;
    expectError("offerGone", () => act(state, 2, { type: "accept", offerId: id }));
    state = act(state, 1, { type: "accept", offerId: id });
    expect(state.players[0]).toMatchObject({ pantry: ["beef", "egg"], money: 1300, cards: [] });
    expect(state.players[1]).toMatchObject({ pantry: ["beef"], money: 700, cards: ["steal"] });
    expect(state.offers).toEqual([]);
  });

  test("garbage can be paid to get rid of", () => {
    let state = start();
    state = act(state, 1, { type: "offer", to: null, give: bundle({ garbage: 2, money: 100 }), take: bundle() });
    state = act(state, 2, { type: "accept", offerId: state.offers[0]!.id });
    expect(state.players.map(({ garbage }) => garbage)).toEqual([0, 0, 2]);
  });

  test("recipes are only swapped for the same kind", () => {
    let state = start();
    const [a, b] = state.players.map(({ recipes }) => recipes);
    expectError("invalidOffer", () =>
      act(state, 0, {
        type: "offer",
        to: 1,
        give: bundle({ recipes: [a!.basic!] }),
        take: bundle({ recipes: [b!.gourmet!] }),
      }),
    );
    const swap = { give: bundle({ recipes: [a!.basic!] }), take: bundle({ recipes: [b!.basic!] }) };
    state = act(state, 0, { type: "offer", to: 1, ...swap });
    state = act(state, 1, { type: "accept", offerId: state.offers[0]!.id });
    expect(state.players[0]!.recipes).toEqual({ basic: b!.basic, gourmet: a!.gourmet });
    expect(state.players[1]!.recipes).toEqual({ basic: a!.basic, gourmet: b!.gourmet });
  });

  test("an offer fails once one side no longer has what it takes", () => {
    let state = start();
    const give = bundle({ money: 1000 });
    state = act(state, 2, { type: "offer", to: null, give, take: bundle({ ingredients: ["egg"] }) });
    const { id } = state.offers[0]!;
    expectError("invalidOffer", () => act(state, 0, { type: "accept", offerId: id }));
    state = act(state, 2, { type: "buyShelf", market: "meat" });
    expectError("offerGone", () => act(state, 1, { type: "accept", offerId: id }));
  });

  test("nobody can offer or ask for what is not there", () => {
    const state = start();
    const offer = (give = bundle(), take = bundle()) => act(state, 0, { type: "offer", to: 1, give, take });
    expectError("invalidOffer", () => offer());
    expectError("invalidOffer", () => offer(bundle({ ingredients: ["beef", "beef", "beef"] })));
    expectError("invalidOffer", () => offer(bundle(), bundle({ ingredients: ["goat"] })));
    expectError("invalidOffer", () => offer(bundle(), bundle({ cards: ["block"] })));
    expectError("invalidOffer", () => offer(bundle({ recipes: ["bakso"] }), bundle({ recipes: ["bakso"] })));
  });

  test("offers do not last longer than the phase", () => {
    let state = start();
    state = act(state, 0, { type: "offer", to: null, give: bundle({ money: 100 }), take: bundle() });
    expect(allDone(state).offers).toEqual([]);
  });

  test("nobody can have the same upgrade twice", () => {
    let state = visit(newGame(2, { upgrades: ["ads"] }, { upgrades: ["ads"] }), "supplier", "supplier");
    state = act(state, 0, { type: "offer", to: 1, give: bundle({ upgrades: ["ads"] }), take: bundle({ money: 100 }) });
    expectError("ownsUpgrade", () => act(state, 1, { type: "accept", offerId: state.offers[0]!.id }));
  });
});

describe("prices", () => {
  test("a discount halves them, rounded up to a hundred", () => {
    let state = newGame(2, { cards: ["discount"] });
    state = act(state, 0, { type: "playCard", play: { card: "discount" } });
    expect(ingredientPrice(state, 0, "carbs", false)).toBe(100);
    expect(ingredientPrice(state, 0, "meat", false)).toBe(100);
    expect(ingredientPrice(state, 0, "mystery", false)).toBe(200);
  });

  test("some restaurants pay less for what is on the shelf", () => {
    const state = newGame(2, { cuisine: "kalimantan", level: 1 });
    expect(ingredientPrice(state, 0, "prepared", true)).toBe(100);
    expect(ingredientPrice(state, 0, "prepared", false)).toBe(200);
    expect(ingredientPrice(state, 0, "meat", true)).toBe(200);
  });
});
