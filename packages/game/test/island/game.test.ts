import { describe, expect, test } from "bun:test";
import { secureRng, seededRng } from "../../src/core/rng";
import { applyAction, createGame, mustAct, viewFor } from "../../src/island/game";
import { goods, total } from "../../src/island/goods";
import { islandGame } from "../../src/island/module";
import { bonusesOf, marketRate, openSpots, pointsOf } from "../../src/island/rules";
import { WINNING_POINTS, type Action, type GameState } from "../../src/island/types";
import { dice, INLAND, PATHS, SPOTS, TILES, tradingGame, village } from "./helpers";

const act = (state: GameState, player: number, action: Action, rng = seededRng(5)) =>
  applyAction(state, player, action, rng);

describe("the first villages", () => {
  test("go around the table and back, and the second one brings goods", () => {
    let state = createGame("crescent", 4, seededRng(3));
    const order: number[] = [];
    while (state.phase === "settle") {
      const player = state.current;
      order.push(player);
      const spot = openSpots(state)[0]!;
      state = act(state, player, { type: "settle", spot, path: SPOTS[spot]!.paths[0]! });
      const yields = SPOTS[spot]!.tiles.filter((tile) => state.land.terrain[tile] !== "volcano").length;
      expect(total(state.hands[player]!)).toBe(order.length > 4 ? yields : 0);
    }
    const around = [0, 1, 2, 3].map((i) => (state.first + i) % 4);
    expect(order).toEqual([...around, ...around.toReversed()]);
    expect(state).toMatchObject({ phase: "roll", current: state.first });
    // Two harbours bring a bonus point right away.
    expect([0, 1, 2, 3].map((player) => pointsOf(state, player) - bonusesOf(state, player).length)).toEqual([2, 2, 2, 2]);
  });

  test("need space, and a road that starts there", () => {
    const state = createGame("crescent", 3, seededRng(3));
    const { id: spot, paths, neighbours } = INLAND;
    const elsewhere = PATHS.find(({ spots }) => !spots.includes(spot))!.id;
    const settle = (at: number, path: number) => () => act(state, state.current, { type: "settle", spot: at, path });
    expect(settle(spot, elsewhere)).toThrow("noRoadThere");
    village(state, 1, spot);
    expect(settle(spot, paths[0]!)).toThrow("spotTaken");
    expect(settle(neighbours[0]!, SPOTS[neighbours[0]!]!.paths[0]!)).toThrow("tooClose");
  });
});

describe("rolling", () => {
  function beforeRoll() {
    const state = { ...tradingGame(), phase: "roll" as const };
    const tile = TILES.find(({ id }) => state.land.numbers[id] === 8)!;
    const resource = state.land.terrain[tile.id] as Exclude<(typeof state.land.terrain)[number], "volcano">;
    village(state, 0, tile.spots[0]!);
    village(state, 1, tile.spots[2]!, true);
    return { state, tile, resource };
  }
  const gained = (state: GameState, resource: keyof GameState["hands"][number]) =>
    state.hands.map((hand) => hand[resource]);

  test("gives one to a village and two to a town", () => {
    const { state, resource } = beforeRoll();
    const after = act(state, 0, { type: "roll" }, dice(3, 5));
    expect(after).toMatchObject({ phase: "trade", dice: [3, 5] });
    const others = after.land.numbers.filter((number, i) => number === 8 && after.land.terrain[i] === resource);
    if (others.length === 1) expect(gained(after, resource)).toEqual([1, 2, 0]);
    expect(gained(after, resource)[1]).toBeGreaterThanOrEqual(2);
  });

  test("gives nothing where the boars are", () => {
    const { state, tile } = beforeRoll();
    const before = act(state, 0, { type: "roll" }, dice(3, 5)).hands.map(total);
    state.boars = tile.id;
    const after = act(state, 0, { type: "roll" }, dice(3, 5)).hands.map(total);
    expect(after[0]).toBe(before[0]! - 1);
    expect(after[1]).toBe(before[1]! - 2);
  });

  test("a 7 makes full hands drop half, and then moves the boars", () => {
    const { state, tile, resource } = beforeRoll();
    state.hands = [goods({ teak: 9 }), goods({ iron: 8 }), goods({ rice: 6, iron: 5 })];
    let after = act(state, 0, { type: "roll" }, dice(3, 4));
    expect(after).toMatchObject({ phase: "drop", toDrop: [4, 0, 5] });
    expect([0, 1, 2].filter((player) => mustAct(after, player))).toEqual([0, 2]);
    expect(() => act(after, 2, { type: "drop", goods: goods({ rice: 4 }) })).toThrow("wrongDrop");
    expect(() => act(after, 2, { type: "drop", goods: goods({ teak: 5 }) })).toThrow("notEnoughGoods");
    after = act(after, 2, { type: "drop", goods: goods({ rice: 5 }) });
    after = act(after, 0, { type: "drop", goods: goods({ teak: 4 }) });
    expect(after.phase).toBe("boars");
    expect(() => act(after, 0, { type: "moveBoars", tile: after.boars, victim: null })).toThrow("wrongTile");
    expect(() => act(after, 0, { type: "moveBoars", tile: tile.id, victim: null })).toThrow("wrongVictim");
    after = act(after, 0, { type: "moveBoars", tile: tile.id, victim: 1 });
    expect(after).toMatchObject({ phase: "trade", boars: tile.id });
    expect(after.hands[0]!.iron).toBe(1);
    expect(after.hands[1]!.iron).toBe(7);

    const stolen = (player: number) => viewFor(after, player).log.at(-1);
    expect(stolen(0)).toMatchObject({ resource: "iron" });
    expect(stolen(1)).toMatchObject({ resource: "iron" });
    expect(stolen(2)).toMatchObject({ resource: null });
    expect(resource).toBeDefined();
  });
});

describe("building", () => {
  const rich = { teak: 9, brick: 9, rice: 9, buffalo: 9, iron: 9 };

  test("starts at your own places and costs goods", () => {
    let state = tradingGame([rich, {}, {}]);
    village(state, 0, INLAND.id);
    const [path] = INLAND.paths;
    const end = PATHS[path!]!.spots.find((spot) => spot !== INLAND.id)!;
    const next = SPOTS[end]!.paths.find((each) => each !== path)!;
    const corner = PATHS[next]!.spots.find((spot) => spot !== end)!;
    expect(() => act(state, 0, { type: "build", piece: "road", at: next })).toThrow("noRoadThere");
    state = act(state, 0, { type: "build", piece: "road", at: path! });
    expect(() => act(state, 0, { type: "build", piece: "road", at: path! })).toThrow("pathTaken");
    expect(() => act(state, 0, { type: "build", piece: "village", at: end })).toThrow("tooClose");
    expect(() => act(state, 0, { type: "build", piece: "village", at: corner })).toThrow("noRoadThere");
    state = act(state, 0, { type: "build", piece: "road", at: next });
    state = act(state, 0, { type: "build", piece: "village", at: corner });
    state = act(state, 0, { type: "build", piece: "town", at: corner });
    expect(() => act(state, 0, { type: "build", piece: "town", at: corner })).toThrow("notYourVillage");
    expect(state.hands[0]).toEqual({ teak: 6, brick: 6, rice: 6, buffalo: 7, iron: 7 });
    expect(pointsOf(state, 0)).toBe(3);
  });

  test("cannot pass through someone else's village, or without the goods", () => {
    const state = tradingGame([rich, {}, {}]);
    const [path] = INLAND.paths;
    const end = PATHS[path!]!.spots.find((spot) => spot !== INLAND.id)!;
    const next = SPOTS[end]!.paths.find((each) => each !== path)!;
    state.roads[path!] = 0;
    village(state, 1, end);
    expect(() => act(state, 0, { type: "build", piece: "road", at: next })).toThrow("noRoadThere");
    state.buildings[end] = null;
    state.hands[0] = goods({ teak: 5 });
    expect(() => act(state, 0, { type: "build", piece: "road", at: next })).toThrow("notEnoughGoods");
  });

  test("ends the game when someone has enough points", () => {
    const state = tradingGame([rich, {}, {}]);
    // Inland, where no harbour brings a bonus.
    const inland = () => openSpots(state).find((spot) => SPOTS[spot]!.tiles.length === 3)!;
    while (pointsOf(state, 0) < WINNING_POINTS - 1) village(state, 0, inland(), pointsOf(state, 0) < WINNING_POINTS - 2);
    const at = inland();
    state.roads[SPOTS[at]!.paths[0]!] = 0;
    const after = act(state, 0, { type: "build", piece: "village", at });
    expect(after.phase).toBe("finished");
    expect(after.results!.map(({ player, rank, points }) => [player, rank, points])).toEqual([
      [0, 1, WINNING_POINTS],
      [1, 2, 0],
      [2, 2, 0],
    ]);
    expect(() => act(after, 0, { type: "endTurn" })).toThrow("gameFinished");
  });
});

describe("trading", () => {
  test("at the market, where a harbour gives a better rate", () => {
    const state = tradingGame([{ teak: 4 }, {}, {}]);
    const after = act(state, 0, { type: "market", give: "teak", take: "iron" });
    expect(after.hands[0]).toEqual(goods({ iron: 1 }));
    expect(() => act(after, 0, { type: "market", give: "iron", take: "teak" })).toThrow("notEnoughGoods");

    const { harbours } = state.land;
    village(state, 0, PATHS[harbours.find(({ resource }) => !resource)!.path]!.spots[0]);
    expect(marketRate(state, 0, "teak")).toBe(3);
    village(state, 0, PATHS[harbours.find(({ resource }) => resource === "teak")!.path]!.spots[1]);
    expect(marketRate(state, 0, "teak")).toBe(2);
    expect(marketRate(state, 0, "iron")).toBe(3);
    expect(marketRate(state, 1, "teak")).toBe(4);
  });

  const give = goods({ teak: 1 });
  const take = goods({ iron: 2 });

  test("with whoever agrees", () => {
    let state = act(tradingGame([{ teak: 1 }, { iron: 2 }, { iron: 3 }]), 0, { type: "propose", give, take });
    const dealId = state.deal!.id;
    expect([0, 1, 2].filter((player) => mustAct(state, player))).toEqual([1, 2]);
    expect(() => act(state, 0, { type: "endTurn" })).toThrow("dealOpen");
    expect(() => act(state, 0, { type: "closeDeal", dealId, partner: 1 })).toThrow("wrongDeal");
    state = act(state, 1, { type: "answer", dealId, agree: true });
    expect(() => act(state, 1, { type: "answer", dealId, agree: false })).toThrow("dealGone");
    state = act(state, 2, { type: "answer", dealId, agree: false });
    expect([0, 1, 2].filter((player) => mustAct(state, player))).toEqual([0]);
    state = act(state, 0, { type: "closeDeal", dealId, partner: 1 });
    expect(state.hands).toEqual([take, give, goods({ iron: 3 })]);
    expect(state.deal).toBeNull();
  });

  test("ends when nobody agrees, and only a few times per turn", () => {
    let state = tradingGame([{ teak: 1 }, { iron: 2 }, { iron: 2 }]);
    for (let left = state.dealsLeft; left > 0; left--) {
      state = act(state, 0, { type: "propose", give, take });
      for (const player of [1, 2]) {
        state = act(state, player, { type: "answer", dealId: state.deal!.id, agree: false });
      }
      expect(state.deal).toBeNull();
    }
    expect(() => act(state, 0, { type: "propose", give, take })).toThrow("noDealsLeft");
  });

  test("does not wait for players without the goods", () => {
    const one = act(tradingGame([{ teak: 1 }, { iron: 2 }, { iron: 1 }]), 0, { type: "propose", give, take });
    expect(one.deal!.answers).toEqual([false, null, false]);
    const none = act(tradingGame([{ teak: 1 }, { iron: 1 }, {}]), 0, { type: "propose", give, take });
    expect(none).toMatchObject({ deal: null, dealsLeft: 2 });
    expect(none.log.at(-1)).toMatchObject({ type: "noDeal", take });
  });

  test("needs something from both sides", () => {
    const state = tradingGame([{ teak: 2 }, {}, {}]);
    for (const wrong of [goods(), goods({ teak: 1 })]) {
      expect(() => act(state, 0, { type: "propose", give, take: wrong })).toThrow("wrongDeal");
    }
    expect(() => act(state, 0, { type: "propose", give: goods({ teak: 3 }), take })).toThrow("notEnoughGoods");
  });
});

describe("whole games", () => {
  const play = (count: number, seed: number, choose: typeof islandGame.chooseBotAction) => {
    const rng = seededRng(seed);
    let state = islandGame.create({ map: "crescent" }, count, rng);
    for (let steps = 0; state.phase !== "finished" && steps < 4000; steps++) {
      const player = state.hands.findIndex((_, i) => mustAct(state, i));
      const before = state;
      const action = choose(viewFor(state, player), (["easy", "medium", "hard"] as const)[player % 3]!, rng);
      expect(islandGame.action.safeParse(action)).toEqual({ success: true, data: action });
      state = applyAction(state, player, action, rng);
      expect(state.turn).toBeGreaterThanOrEqual(before.turn);
      for (const hand of state.hands) expect(Math.min(...Object.values(hand))).toBeGreaterThanOrEqual(0);
    }
    return state;
  };

  test("bots reach the end with legal moves", () => {
    for (let seed = 0; seed < 40; seed++) {
      const state = play(3 + (seed % 2), seed, islandGame.chooseBotAction);
      expect(state.phase).toBe("finished");
      expect(state.results![0]!.points).toBeGreaterThanOrEqual(WINNING_POINTS);
    }
  });

  test("the fallback is legal in every phase", () => {
    const rng = seededRng(9);
    let state = islandGame.create({ map: "crescent" }, 4, rng);
    for (let steps = 0; state.phase !== "finished" && steps < 1500; steps++) {
      const player = state.hands.findIndex((_, i) => mustAct(state, i));
      const [fallback] = islandGame.fallbackActions(state, player);
      const next = applyAction(state, player, fallback!, rng);
      const action = islandGame.chooseBotAction(viewFor(state, player), "medium", rng);
      state = rng() < 0.3 ? next : applyAction(state, player, action, rng);
    }
  });

  test("nobody sees the goods of others", () => {
    const view = viewFor(tradingGame([{ teak: 1 }, { iron: 3 }, {}]), 0);
    expect(view).not.toHaveProperty("hands");
    expect(view.handSizes).toEqual([1, 3, 0]);
  });

  test("needs 3 or 4 players", () => {
    expect(() => createGame("crescent", 2, secureRng)).toThrow();
    expect(() => createGame("crescent", 5, secureRng)).toThrow();
  });
});
