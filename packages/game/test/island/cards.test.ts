import { describe, expect, test } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { CARD_COUNTS, CARD_PRICES, rainTiles, suggestHelp } from "../../src/island/cards";
import { applyAction, viewFor } from "../../src/island/game";
import { COSTS, goods, minus, total } from "../../src/island/goods";
import { PATHS, SPOTS, TILES } from "../../src/island/map";
import { islandGame } from "../../src/island/module";
import { marketRate, pointsOf } from "../../src/island/rules";
import { CARDS, WINNING_POINTS, type Action, type Card, type GameState } from "../../src/island/types";
import { dice, INLAND, tradingGame, village } from "./helpers";

const act = (state: GameState, player: number, action: Action, rng = seededRng(5)) =>
  applyAction(state, player, action, rng);
const RICH = goods({ teak: 9, brick: 9, rice: 9, buffalo: 9, iron: 9 });

/** Player 0 has these cards and is about to trade. */
function withCards(...cards: Card[]): GameState {
  const state = tradingGame([RICH, {}, {}]);
  state.cards[0] = cards;
  return state;
}
const countCards = (state: GameState) =>
  [state.deck, state.discard, state.openCards, ...state.cards, ...state.placed].flat().length;

describe("the village hall", () => {
  test("sells three different cards, and replaces what is sold", () => {
    let state = tradingGame([RICH, {}, {}]);
    expect(new Set(state.openCards).size).toBe(3);
    const card = state.openCards[0]!;
    const all = countCards(state);
    expect(all).toBe(Object.values(CARD_COUNTS).reduce((a, b) => a + b));
    state = act(state, 0, { type: "buyCard", card });
    expect(state.hands[0]).toEqual(minus(RICH, CARD_PRICES[card]));
    expect([...state.cards[0]!, ...state.placed[0]!]).toEqual([card]);
    expect(state.openCards).toHaveLength(3);
    expect(countCards(state)).toBe(all);
  });

  test("has its limits", () => {
    const state = tradingGame([RICH, {}, {}]);
    state.openCards = ["rains", "barn", "eastWind"];
    const buy = (card: Card) => () => act(state, 0, { type: "buyCard", card });
    expect(buy("teamwork")).toThrow("cardNotOpen");
    state.placed[0] = ["barn"];
    expect(buy("barn")).toThrow("cardOwned");
    state.cards[0] = ["teamwork", "teamwork"];
    expect(buy("rains")).toThrow("cardsFull");
    state.cards[0] = [];
    state.hands[0] = goods({ rice: 1 });
    expect(buy("eastWind")).toThrow("notEnoughGoods");
    expect(() => act(state, 1, { type: "buyCard", card: "rains" })).toThrow("notYourTurn");
  });

  test("uses played cards again when the deck is empty", () => {
    let state = tradingGame([RICH, {}, {}]);
    Object.assign(state, { deck: [], discard: ["rains"], openCards: ["barn", "eastWind", "teamwork"] });
    state = act(state, 0, { type: "buyCard", card: "eastWind" });
    expect(state).toMatchObject({ deck: [], discard: [], openCards: ["barn", "teamwork", "rains"] });
    state = act(state, 0, { type: "buyCard", card: "barn" });
    expect(state.openCards).toEqual(["teamwork", "rains"]);
  });

  test("nobody sees what comes next", () => {
    const view = viewFor(tradingGame(), 0);
    expect(view).not.toHaveProperty("deck");
    expect(view).not.toHaveProperty("discard");
  });
});

describe("cards", () => {
  const play = (card: Card, tile: number | null = null): Action => ({ type: "playCard", card, tile });

  test("can be played once per turn, by their owner", () => {
    const state = withCards("eastWind", "teamwork");
    expect(() => act(state, 0, play("rains"))).toThrow("cardNotYours");
    const after = act(state, 0, play("eastWind"));
    expect(after).toMatchObject({ cardPlayed: true, discard: ["eastWind"] });
    expect(after.cards[0]).toEqual(["teamwork"]);
    expect(() => act(after, 0, play("teamwork"))).toThrow("cardPlayed");
  });

  test("the east wind gives the best rate until the turn ends", () => {
    let state = act(withCards("eastWind"), 0, play("eastWind"));
    expect(marketRate(state, 0, "teak")).toBe(2);
    expect(marketRate(state, 1, "teak")).toBe(4);
    state = act(state, 0, { type: "market", give: "teak", take: "iron" });
    expect(state.hands[0]).toMatchObject({ teak: 7, iron: 10 });
    state = act(state, 0, { type: "endTurn" });
    expect(marketRate(state, 0, "teak")).toBe(4);
    expect(marketRate(state, 1, "teak")).toBe(4);
  });

  test("with teamwork the neighbours pay for two goods of one building", () => {
    const state = withCards("teamwork");
    village(state, 0, INLAND.id);
    state.hands[0] = goods({ brick: 1, rice: 2 });
    const town: Action = { type: "build", piece: "town", at: INLAND.id };
    expect(() => act(state, 0, town)).toThrow("notEnoughGoods");
    const helped = act(state, 0, play("teamwork"));
    const built = act(helped, 0, town);
    expect(built.hands[0]).toEqual(goods());
    expect(built.helping).toBe(false);

    helped.hands[0] = { ...RICH };
    const chosen = act(helped, 0, { ...town, help: goods({ rice: 2 }) });
    expect(chosen.hands[0]).toEqual(goods({ ...RICH, brick: 8, iron: 7 }));
    for (const help of [goods({ teak: 1 }), goods({ rice: 2, iron: 1 })]) {
      expect(() => act(helped, 0, { ...town, help })).toThrow("wrongHelp");
    }
    expect(() => act(withCards(), 0, { type: "build", piece: "road", at: 0, help: goods() })).toThrow("noRoadThere");
    expect(act(helped, 0, { type: "endTurn" }).helping).toBe(false);
  });

  test("the help goes to what is missing first", () => {
    expect(suggestHelp(goods({ brick: 1, rice: 2 }), COSTS.town)).toEqual(goods({ iron: 2 }));
    expect(suggestHelp(goods({ brick: 9, rice: 1, iron: 1 }), COSTS.town)).toEqual(goods({ rice: 1, iron: 1 }));
    expect(total(suggestHelp(RICH, COSTS.road))).toBe(2);
  });

  test("the boar tamer leads the boars back to the volcano, without loot", () => {
    const state = withCards("boarTamer");
    expect(() => act(state, 0, play("boarTamer"))).toThrow("boarsHome");
    const volcano = state.boars;
    state.boars = TILES.find(({ id }) => id !== volcano)!.id;
    const after = act(state, 0, play("boarTamer"));
    expect(after.boars).toBe(volcano);
    expect(after.hands).toEqual(state.hands);
  });

  test("the rain lets one tile of your own yield for everyone there", () => {
    const state = withCards("rains");
    const tile = TILES.find(({ id }) => state.land.terrain[id] !== "volcano")!;
    const resource = state.land.terrain[tile.id] as keyof typeof RICH;
    village(state, 0, tile.spots[0]!);
    village(state, 1, tile.spots[2]!, true);
    const after = act(state, 0, play("rains", tile.id));
    expect(after.hands[0]![resource]).toBe(10);
    expect(after.hands[1]).toEqual(goods({ [resource]: 2 }));
    expect(after.log.at(-1)).toMatchObject({ type: "playCard", tile: tile.id });

    const far = TILES.find(({ id }) => !rainTiles(state, 0).includes(id))!.id;
    expect(() => act(state, 0, play("rains", far))).toThrow("noRainThere");
    expect(() => act(state, 0, play("rains"))).toThrow("noRainThere");
    state.boars = tile.id;
    expect(() => act(state, 0, play("rains", tile.id))).toThrow("noRainThere");
  });

  test("the night watch stops one theft", () => {
    const state = { ...tradingGame([{}, { iron: 3 }, {}]), phase: "boars" as const };
    state.placed[1] = ["nightWatch", "barn"];
    const tile = TILES.find(({ id }) => id !== state.boars)!;
    village(state, 1, tile.spots[0]!);
    let after = act(state, 0, { type: "moveBoars", tile: tile.id, victim: 1 });
    expect(after.hands[1]).toEqual(goods({ iron: 3 }));
    expect(after).toMatchObject({ phase: "trade", boars: tile.id, discard: ["nightWatch"] });
    expect(after.placed[1]).toEqual(["barn"]);
    expect(after.log.at(-1)).toMatchObject({ guarded: true, resource: null });

    after = act({ ...after, phase: "boars", boars: state.boars }, 0, { type: "moveBoars", tile: tile.id, victim: 1 });
    expect(after.hands[0]).toEqual(goods({ iron: 1 }));
  });

  test("with a barn, twelve goods are safe", () => {
    const state = { ...tradingGame([{ teak: 12 }, { teak: 12 }, { teak: 13 }]), phase: "roll" as const };
    state.placed[0] = ["barn"];
    state.placed[2] = ["barn"];
    expect(act(state, 0, { type: "roll" }, dice(3, 4)).toDrop).toEqual([0, 6, 6]);
  });
});

describe("bonus points", () => {
  /** Builds a village at this harbour with a road that leads there. */
  function settleAt(state: GameState, player: number, harbour: number): GameState {
    const spot = PATHS[state.land.harbours[harbour]!.path]!.spots[0];
    state.roads[SPOTS[spot]!.paths[0]!] = player;
    return act({ ...state, current: player }, player, { type: "build", piece: "village", at: spot });
  }

  test("go to the first one with two harbours, until someone has more", () => {
    let state = tradingGame([RICH, RICH, {}]);
    state = settleAt(state, 0, 0);
    expect(state.bonuses.harbour).toBeNull();
    state = settleAt(state, 0, 1);
    expect(state.bonuses.harbour).toBe(0);
    expect(pointsOf(state, 0)).toBe(3);
    state = settleAt(settleAt(state, 1, 2), 1, 3);
    expect(state.bonuses.harbour).toBe(0);
    state = settleAt(state, 1, 4);
    expect(state.bonuses.harbour).toBe(1);
    expect(state.log.at(-1)).toMatchObject({ type: "bonus", bonus: "harbour", player: 1, from: 0 });
    expect([0, 1].map((player) => pointsOf(state, player))).toEqual([2, 4]);
  });

  const give = goods({ teak: 1 });
  const take = goods({ iron: 1 });
  const trade = (state: GameState) => {
    const open = act(state, 0, { type: "propose", give, take });
    const dealId = open.deal!.id;
    const agreed = act(open, 1, { type: "answer", dealId, agree: true });
    return act(agreed, 0, { type: "closeDeal", dealId, partner: 1 });
  };
  const nextOwnTurn = (state: GameState) => ({ ...state, turn: state.turn + 3, dealsLeft: 3, dealCounted: false });

  test("go to the first one with two deals, where only one per turn counts", () => {
    let state = trade(trade(tradingGame([RICH, RICH, {}])));
    expect(state.dealsMade).toEqual([1, 0, 0]);
    expect(state.bonuses.market).toBeNull();
    state = trade(nextOwnTurn(state));
    expect(state.bonuses.market).toBe(0);
    expect(pointsOf(state, 0)).toBe(1);
  });

  test("can win the game", () => {
    const state = tradingGame([RICH, RICH, {}]);
    state.dealsMade[0] = 1;
    const inland = SPOTS.filter(({ tiles }) => tiles.length === 3).map(({ id }) => id);
    for (let i = 0; pointsOf(state, 0) < WINNING_POINTS - 1; i++) village(state, 0, inland[i]!, true);
    const after = trade(state);
    expect(after.phase).toBe("finished");
    expect(after.results![0]).toMatchObject({ player: 0, points: WINNING_POINTS, bonuses: ["market"] });
  });
});

test("no card ever gets lost between bots", () => {
  const all = Object.values(CARD_COUNTS).reduce((a, b) => a + b);
  const used = new Set<string>();
  for (let seed = 0; seed < 25; seed++) {
    const rng = seededRng(seed);
    let state = islandGame.create({}, 4, rng);
    for (let steps = 0; state.phase !== "finished" && steps < 4000; steps++) {
      const player = state.hands.findIndex((_, i) => islandGame.mustAct(state, i));
      state = applyAction(state, player, islandGame.chooseBotAction(viewFor(state, player), "hard", rng), rng);
      expect(countCards(state)).toBe(all);
      const last = state.log.at(-1);
      if (last?.type === "buyCard") used.add(last.card);
    }
  }
  expect(used).toEqual(new Set(CARDS));
});
