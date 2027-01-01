import { describe, expect, test } from "bun:test";
import { bestUse, getRecipe, type Ingredient, type PlayerState } from "../../src/restaurant";
import { mustAct } from "../../src/restaurant/engine/game";
import { act, allDone, answer, dish, expectError, kitchen } from "./helpers";

const single = (...items: Ingredient[]) => items.map((item) => [item]);
/** Beef, chilli and onion, for 3 points and 1 bag of garbage. */
const DENDENG = { basic: "dendeng-balado", gourmet: "gudeg" };
/** Six ingredients, for 6 points and 4 bags of garbage. */
const RENDANG = { basic: "tinutuan", gourmet: "rendang" };
const rendang: Ingredient[] = ["beef", "coconutMilk", "coconut", "lemongrass", "chilli", "onion"];

describe("cooking", () => {
  test("a dish costs its ingredients and brings points, garbage and a new recipe", () => {
    let state = kitchen({ recipes: RENDANG, pantry: [...rendang, "egg"] });
    expect(state.phase).toBe("cook");
    state = act(state, 0, dish({ kind: "gourmet", use: single(...rendang) }));
    const me = state.players[0]!;
    expect(me).toMatchObject({ points: 6, garbage: 4, pantry: ["egg"], cooked: [{ recipeId: "rendang", points: 6 }] });
    expect(getRecipe(me.recipes.gourmet!).kind).toBe("gourmet");
    expect(me.recipes.gourmet).not.toBe("rendang");
    // Nobody can cook anything else, so the next day has begun.
    expect(state.day).toBe(2);
  });

  test("the day goes on at once when nobody can cook", () => {
    expect(kitchen({ recipes: DENDENG, pantry: [] })).toMatchObject({ phase: "plan", day: 2 });
  });

  test("garbage takes points away, but never more than the recipe has", () => {
    const use = single("beef", "chilli", "onion");
    const pantry = use.flat();
    const cooked = (garbage: number) =>
      act(kitchen({ recipes: DENDENG, pantry, garbage, cuisine: "sumatera" }), 0, dish({ kind: "basic", use }));
    expect(cooked(1).players[0]).toMatchObject({ points: 3, cooked: [{ recipeId: "dendeng-balado", points: 3 }] });
    // The point for its own cuisine is safe. The dish adds a bag of its own.
    expect(cooked(9).players[0]).toMatchObject({ points: 1, garbage: 10 });
  });

  test("only one dish a day, or one of each kind with two cooktops", () => {
    const pantry: Ingredient[] = [...rendang, "rice", "cassava", "greens"];
    const gourmet = dish({ kind: "gourmet", use: single(...rendang) });
    const basic = dish({ kind: "basic", use: single("rice", "cassava", "greens") });
    let state = kitchen({ recipes: RENDANG, pantry }, { recipes: RENDANG, pantry });
    state = act(state, 0, gourmet);
    expect(mustAct(state, 0)).toBe(false);
    expectError("alreadyCooked", () => act(state, 0, basic));

    state = kitchen({ recipes: RENDANG, pantry, upgrades: ["cooktop"], level: 3 });
    state = act(state, 0, gourmet);
    expect(state.phase).toBe("cook");
    state = act(state, 0, basic);
    // The garbage of the first dish does not count for the second.
    expect(state.players[0]).toMatchObject({ points: 8, garbage: 4 });
  });

  test("the ingredients must be right and be there", () => {
    const state = kitchen({ recipes: DENDENG, pantry: ["beef", "chilli", "onion", "egg"] });
    const cook = (...items: Ingredient[]) => act(state, 0, dish({ kind: "basic", use: single(...items) }));
    expectError("wrongIngredients", () => cook("beef", "chilli"));
    expectError("wrongIngredients", () => cook("beef", "chilli", "egg"));
    expectError("wrongIngredients", () => cook("magicSpice", "chilli", "onion"));
  });

  test("magic spice stands for anything, and tempeh for meat with less garbage", () => {
    let state = kitchen({
      recipes: { basic: "tinutuan", gourmet: "rendang" },
      pantry: ["tempeh", "magicSpice", "coconut", "lemongrass", "chilli", "onion"],
    });
    const use = single("tempeh", "magicSpice", "coconut", "lemongrass", "chilli", "onion");
    state = act(state, 0, dish({ kind: "gourmet", use }));
    expect(state.players[0]).toMatchObject({ points: 6, garbage: 3, pantry: [] });
  });

  test("sambal and nutmeg add a point, unless the recipe asks for them", () => {
    const pantry: Ingredient[] = ["beef", "chilli", "onion", "sambal"];
    const use = single("beef", "chilli", "onion");
    let state = kitchen({ recipes: DENDENG, pantry });
    state = act(state, 0, dish({ kind: "basic", use, boost: true }));
    expect(state.players[0]).toMatchObject({ points: 4, pantry: [] });

    const soup = single("fish", "nutmeg", "tomato", "lemongrass", "sago");
    state = kitchen({ recipes: { basic: "tinutuan", gourmet: "ikan-kuah-pala" }, pantry: soup.flat() });
    expectError("wrongIngredients", () => act(state, 0, dish({ kind: "gourmet", use: soup, boost: true })));
  });

  test("the chef with muscles cooks meat for vegetables and is paid for it", () => {
    let state = kitchen({ recipes: DENDENG, chef: "meatForVegetables", money: 0, pantry: ["beef", "chilli", "goat"] });
    const { money } = state.players[0]!;
    state = act(state, 0, dish({ kind: "basic", use: single("beef", "chilli", "goat") }));
    // 200 for two meats, and the income of the next day.
    expect(state.players[0]).toMatchObject({ points: 3, money: money + 200 + 300 });
  });

  test("the green chef cooks vegetables for meat and spoils the meat of someone else", () => {
    let state = kitchen(
      { recipes: DENDENG, chef: "vegetablesForMeat", pantry: ["greens", "sprouts", "chilli", "onion"] },
      { pantry: ["goat", "egg"] },
    );
    const use: Ingredient[][] = [["greens", "sprouts"], ["chilli"], ["onion"]];
    const spoil = { target: 1, ingredient: "egg" as Ingredient };
    expectError("invalidTarget", () => act(state, 0, dish({ kind: "basic", use, spoil })));
    state = act(state, 0, dish({ kind: "basic", use, spoil: { target: 1, ingredient: "goat" } }));
    expect(state.players[1]!.pantry).toEqual(["egg"]);
  });

  test("a card can add a point or make a dish vegan", () => {
    let state = kitchen({ recipes: DENDENG, pantry: ["tomato", "chilli", "onion"], cards: ["vegan"], level: 3 });
    expect(state.phase).toBe("cook");
    const use = single("tomato", "chilli", "onion");
    expectError("notYourCard", () => act(state, 0, dish({ kind: "basic", use, card: "review" })));
    expectError("wrongIngredients", () => act(state, 0, dish({ kind: "basic", use })));
    state = act(state, 0, dish({ kind: "basic", use, card: "vegan" }));
    expect(state.players[0]).toMatchObject({ points: 3, cards: [] });

    state = kitchen({ recipes: DENDENG, pantry: ["beef", "chilli", "onion"], cards: ["review"], level: 3, garbage: 5 });
    state = act(state, 0, dish({ kind: "basic", use: single("beef", "chilli", "onion"), card: "review" }));
    expect(state.players[0]).toMatchObject({ points: 1, cards: [] });
  });
});

describe("the best way to cook", () => {
  const dendeng = getRecipe("dendeng-balado");

  test("saves what is hard to get", () => {
    const pantry: Ingredient[] = ["magicSpice", "beef", "chilli", "onion"];
    expect(bestUse({ chef: "toll", pantry }, dendeng)).toEqual({
      use: single("beef", "chilli", "onion"),
      missing: [],
    });
  });

  test("moves meat around when that is the only way", () => {
    const pantry: Ingredient[] = ["beef", "tempeh", "chilli"];
    const { use, missing } = bestUse({ chef: "meatForVegetables", pantry }, dendeng);
    expect(missing).toEqual([]);
    expect(use).toEqual(single("tempeh", "chilli", "beef"));
  });

  test("says what is missing", () => {
    expect(bestUse({ chef: "toll", pantry: ["beef"] }, dendeng).missing).toEqual(["chilli", "onion"]);
  });
});

describe("bonuses", () => {
  const cook = dish({ kind: "basic", use: single("beef", "chilli", "onion") });
  const pantry: Ingredient[] = ["beef", "chilli", "onion"];

  test("money at 3, 7 and 12 points, also when several come at once", () => {
    const state = act(kitchen({ recipes: DENDENG, pantry, cuisine: "sumatera", points: 9, money: 0 }), 0, cook);
    // 300 + 600 + 900, and the income of the next day.
    expect(state.players[0]).toMatchObject({ points: 13, level: 3, money: 300 + 1800 });
  });

  test("a free upgrade, or money for those who have it", () => {
    const cooked = (upgrades: "basicBook"[]) =>
      act(kitchen({ recipes: DENDENG, pantry, cuisine: "jawa", upgrades, money: 0 }), 0, cook).players[0]!;
    expect(cooked([])).toMatchObject({ upgrades: ["basicBook"], level: 1 });
    expect(cooked(["basicBook"]).money).toBe(400);
  });

  test("the game waits while someone chooses a card", () => {
    let state = act(kitchen({ recipes: DENDENG, pantry, points: 4, level: 1 }), 0, cook);
    const choice = state.players[0]!.choices[0]!;
    if (choice.type !== "cards") throw new Error("Expected cards");
    expect(choice.options).toHaveLength(2);
    expect(state.phase).toBe("cook");
    expectError("chooseFirst", () => act(state, 0, { type: "done" }));
    expectError("invalidChoice", () => answer(state, 0, { type: "relief", take: "money" }));
    state = answer(state, 0, { type: "cards", keep: [choice.options[1]!] });
    expect(state.players[0]!.cards).toEqual([choice.options[1]!]);
    expect(state.phase).toBe("plan");
  });

  test("things from different shelves", () => {
    let state = act(kitchen({ recipes: DENDENG, pantry, cuisine: "sunda", points: 4, level: 1 }), 0, cook);
    const choose = (...markets: ("meat" | "mystery")[]) =>
      answer(state, 0, { type: "shelves", markets });
    expectError("invalidChoice", () => choose("meat"));
    expectError("invalidChoice", () => choose("meat", "meat"));
    state = choose("meat", "mystery");
    expect(state.players[0]!.pantry).toHaveLength(2);
  });

  test("one of the ingredients comes back", () => {
    const state = kitchen({ recipes: DENDENG, pantry, cuisine: "sulawesi", points: 7, level: 2 });
    const keep = (item: Ingredient) =>
      act(state, 0, dish({ kind: "basic", use: single("beef", "chilli", "onion"), keep: item }));
    expectError("wrongIngredients", () => keep("egg"));
    expect(keep("beef").players[0]!.pantry).toEqual(["beef"]);
  });

  test("a recipe book lets its owner choose from four", () => {
    let state = act(kitchen({ recipes: DENDENG, pantry, upgrades: ["basicBook"] }), 0, cook);
    const choice = state.players[0]!.choices[0]!;
    if (choice.type !== "recipe") throw new Error("Expected recipes");
    expect(choice.options).toHaveLength(4);
    state = answer(state, 0, { type: "recipe", recipeId: choice.options[3]! });
    expect(state.players[0]!.recipes.basic).toBe(choice.options[3]!);
  });
});

describe("the end", () => {
  const use = single("beef", "chilli", "onion");
  const almost = { recipes: DENDENG, pantry: use.flat(), points: 17, level: 3 };

  test("comes after the day on which someone has 20 points", () => {
    let state = kitchen(almost, { ...almost, points: 18 });
    state = act(state, 0, dish({ kind: "basic", use }));
    expect(state.phase).toBe("cook");
    state = act(state, 1, dish({ kind: "basic", use }));
    expect(state.phase).toBe("finished");
    expect(state.results!.map(({ player, rank, points }) => [player, rank, points])).toEqual([
      [1, 1, 21],
      [0, 2, 20],
    ]);
    expectError("gameFinished", () => act(state, 0, { type: "done" }));
  });

  test("gourmet dishes and then money decide a tie", () => {
    const finish = (a: Partial<PlayerState>, b: Partial<PlayerState>) => {
      let state = kitchen({ ...almost, ...a }, { ...almost, ...b });
      for (const player of [0, 1]) state = act(state, player, dish({ kind: "basic", use }));
      return state.results!.map(({ player, rank }) => [player, rank]);
    };
    expect(finish({ cooked: [{ recipeId: "rendang", points: 6 }] }, { money: 5000 })).toEqual([[0, 1], [1, 2]]);
    expect(finish({}, { money: 5000 })).toEqual([[1, 1], [0, 2]]);
    expect(finish({}, {})).toEqual([[0, 1], [1, 1]]);
  });

  test("nobody wins halfway through the day", () => {
    const state = kitchen({ ...almost, points: 25, pantry: [] }, almost);
    expect(state.phase).toBe("cook");
    expect(allDone(state).phase).toBe("finished");
  });
});
