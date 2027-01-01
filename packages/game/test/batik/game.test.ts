import { describe, expect, test } from "bun:test";
import { columnOf, MOTIFS, motifAt, SIZE, trayCount } from "../../src/batik";
import { createGame, mustAct, viewFor } from "../../src/batik/engine/game";
import { act, clothOf, countPatches, expectError, gameWith, rng, take } from "./helpers";

const EVERY_MOTIF = Object.fromEntries(MOTIFS.map((motif) => [motif, 20]));

describe("setup", () => {
  test("deals four patches on 5, 7 or 9 trays", () => {
    for (const [playerCount, trays] of [[2, 5], [3, 7], [4, 9]] as const) {
      const state = createGame({ playerCount, rng });
      expect(trayCount(playerCount)).toBe(trays);
      expect(state.trays.map((tray) => tray.length)).toEqual(Array(trays).fill(4));
      expect(state).toMatchObject({ round: 1, table: [], canting: true, phase: "playing" });
      expect(state.current).toBe(state.starter);
      expect(countPatches(state)).toEqual(EVERY_MOTIF);
    }
  });

  test("only takes 2 to 4 players", () => {
    expect(() => createGame({ playerCount: 1, rng })).toThrow();
    expect(() => createGame({ playerCount: 5, rng })).toThrow();
  });

  test("every motif has one place in each row and column, and never touches itself", () => {
    for (let i = 0; i < SIZE; i++) {
      expect(new Set(MOTIFS.map((_, column) => motifAt(i, column))).size).toBe(SIZE);
      expect(new Set(MOTIFS.map((_, row) => motifAt(row, i))).size).toBe(SIZE);
      for (const motif of MOTIFS) {
        expect(motifAt(i, columnOf(i, motif))).toBe(motif);
        if (i > 0) expect(Math.abs(columnOf(i, motif) - columnOf(i - 1, motif))).toBeGreaterThan(1);
      }
    }
  });
});

describe("taking patches", () => {
  test("takes all patches of a motif from a tray and moves the others to the table", () => {
    const state = act(gameWith([["kawung", "parang", "kawung", "garing"], ["garing"]]), 0, take(0, "kawung", 2));
    expect(state.players[0]!.racks[2]).toEqual({ motif: "kawung", count: 2 });
    expect(state.trays).toEqual([[], ["garing"]]);
    expect(state.table).toEqual(["parang", "garing"]);
    expect(state.canting).toBe(true);
    expect(state.current).toBe(1);
    expect(state.log.at(-1)).toMatchObject({ type: "take", player: 0, count: 2, scrapped: 0, canting: false });
  });

  test("the first to take from the table also gets the canting", () => {
    let state = gameWith([["garing"]], { table: ["kawung", "parang", "kawung"] });
    state = act(state, 0, take("table", "kawung", 1));
    expect(state.players[0]!).toMatchObject({ scraps: ["canting"] });
    expect(state).toMatchObject({ canting: false, table: ["parang"] });
    state = act(state, 1, take("table", "parang", 0));
    expect(state.players[1]!.scraps).toEqual([]);
  });

  test("patches that do not fit become scraps", () => {
    const state = act(gameWith([["kawung", "kawung", "kawung"], ["garing"]]), 0, take(0, "kawung", 1));
    expect(state.players[0]!).toMatchObject({ scraps: ["kawung"] });
    expect(state.players[0]!.racks[1]).toEqual({ motif: "kawung", count: 2 });
  });

  test("patches can go straight to the scraps", () => {
    const state = act(gameWith([["kawung", "kawung"], ["garing"]]), 0, take(0, "kawung", null));
    expect(state.players[0]!.scraps).toEqual(["kawung", "kawung"]);
  });

  test("more than seven scraps are set aside", () => {
    const state = gameWith([["kawung", "kawung", "kawung"], ["garing"]]);
    state.players[0]!.scraps = Array(6).fill("parang");
    const next = act(state, 0, take(0, "kawung", null));
    expect(next.players[0]!.scraps).toEqual([...Array(6).fill("parang"), "kawung"]);
    expect(next.used).toEqual(["kawung", "kawung"]);
  });

  test("the canting finds a place among full scraps without losing a patch", () => {
    const state = gameWith([["garing"]], { table: ["kawung", "parang"] });
    state.players[0]!.scraps = Array(7).fill("parang");
    const next = act(state, 0, take("table", "kawung", 0));
    expect(next.players[0]!.scraps).toEqual([...Array(6).fill("parang"), "canting"]);
    expect(next.used).toEqual(["parang"]);
  });

  test("refuses what is not allowed", () => {
    const state = gameWith([["kawung"], ["parang"], []]);
    const me = state.players[0]!;
    me.racks[1] = { motif: "garing", count: 1 };
    me.racks[2] = { motif: "kawung", count: 3 };
    me.cloth[3]![columnOf(3, "kawung")] = "kawung";
    expectError("notYourTurn", () => act(state, 1, take(0, "kawung", 0)));
    expectError("noSuchPatch", () => act(state, 0, take(0, "parang", 0)));
    expectError("noSuchPatch", () => act(state, 0, take(2, "kawung", 0)));
    expectError("noSuchPatch", () => act(state, 0, take(8, "kawung", 0)));
    expectError("noSuchPatch", () => act(state, 0, take("table", "kawung", 0)));
    expectError("rackOtherMotif", () => act(state, 0, take(0, "kawung", 1)));
    expectError("rackFull", () => act(state, 0, take(0, "kawung", 2)));
    expectError("motifOnCloth", () => act(state, 0, take(0, "kawung", 3)));
  });

  test("leaves the state it was given alone", () => {
    const state = gameWith([["kawung", "parang"], ["garing"]]);
    const before = structuredClone(state);
    act(state, 0, take(0, "kawung", 0));
    expect(state).toEqual(before);
  });
});

describe("the end of a round", () => {
  test("sews full racks, keeps the others, and charges the scraps", () => {
    const state = gameWith([["kawung", "kawung"]]);
    const me = state.players[0]!;
    me.points = 10;
    me.racks[0] = { motif: "garing", count: 1 };
    me.racks[3] = { motif: "parang", count: 2 };
    me.scraps = ["canting", "garing", "garing"];
    state.canting = false;
    const next = act(state, 0, take(0, "kawung", 1));
    const after = next.players[0]!;
    expect(after.cloth[0]![columnOf(0, "garing")]).toBe("garing");
    expect(after.cloth[1]![columnOf(1, "kawung")]).toBe("kawung");
    expect(after.racks[1]).toEqual({ motif: null, count: 0 });
    expect(after.racks[3]).toEqual({ motif: "parang", count: 2 });
    // Kawung lies right below garing: 1 point, then 2, and the scraps cost 1 + 1 + 2.
    expect(columnOf(0, "garing")).toBe(columnOf(1, "kawung"));
    expect(after).toMatchObject({ points: 10 + 1 + 2 - 4, scraps: [] });
    expect(next.used.toSorted()).toEqual(["garing", "garing", "kawung"]);
  });

  test("whoever has the canting starts the next round", () => {
    const state = gameWith([], { table: ["kawung"], players: 3 });
    state.players[2]!.scraps = ["canting"];
    state.canting = false;
    const next = act(state, 0, take("table", "kawung", 0));
    expect(next).toMatchObject({ round: 2, starter: 2, current: 2, canting: true, table: [] });
    expect(next.trays.every((tray) => tray.length === 4)).toBe(true);
  });

  test("the same player starts again when nobody took the canting", () => {
    const next = act(gameWith([["kawung"]]), 0, take(0, "kawung", 0));
    expect(next).toMatchObject({ round: 2, starter: 0, current: 0 });
  });

  test("nobody drops below zero", () => {
    const state = gameWith([["kawung", "kawung", "kawung"]]);
    const next = act(state, 0, take(0, "kawung", null));
    expect(next.players[0]!.points).toBe(0);
    expect(next.log.find((event) => event.type === "sew")).toMatchObject({ player: 0, lost: 0 });
  });

  test("used patches fill the bag again when it runs out", () => {
    const state = gameWith([["kawung"]]);
    state.bag = ["parang", "parang"];
    state.used = Array(30).fill("garing");
    const next = act(state, 0, take(0, "kawung", 0));
    expect(next.trays.flat().filter((patch) => patch === "parang")).toHaveLength(2);
    expect(next.trays.flat()).toHaveLength(20);
    expect(next.bag).toHaveLength(12);
    expect(next.used).toEqual([]);
  });

  test("deals what is left when there are not enough patches", () => {
    const state = { ...gameWith([["kawung"]]), bag: ["parang" as const], used: [] };
    const next = act(state, 0, take(0, "kawung", 0));
    expect(next.phase).toBe("playing");
    expect(next.trays.flat()).toEqual(["parang"]);
  });

  test("ends the game when there is nothing left to deal", () => {
    const state = { ...gameWith([["kawung"]]), bag: [], used: [] };
    expect(act(state, 0, take(0, "kawung", 0)).phase).toBe("finished");
  });
});

describe("the end of the game", () => {
  test("comes after the round in which someone completes a row", () => {
    const state = gameWith([["kawung"], ["parang"]]);
    state.players[0]!.cloth = clothOf(".xxxx", ".....", ".....", ".....", ".....");
    let next = act(state, 0, take(0, "kawung", 0));
    expect(next.phase).toBe("playing");
    next = act(next, 1, take(1, "parang", 0));
    expect(next.phase).toBe("finished");
    expect(next.results![0]).toMatchObject({ player: 0, rank: 1, clothPoints: 5, rows: 1, bonus: 2, total: 7 });
    expect(mustAct(next, 0) || mustAct(next, 1)).toBe(false);
    expectError("gameFinished", () => act(next, 0, take("table", "kawung", 0)));
  });

  test("a full column does not end it", () => {
    const state = gameWith([["kawung"]]);
    state.players[0]!.cloth = clothOf(".....", "x....", "x....", "x....", "x....");
    expect(act(state, 0, take(0, "kawung", 0))).toMatchObject({ phase: "playing", results: null });
  });
});

test("a view hides the order of the bag", () => {
  const state = createGame({ playerCount: 2, rng });
  const view = viewFor(state, 1);
  expect(view).toMatchObject({ bagCount: 80, usedCount: 0, you: { index: 1 } });
  expect(view).not.toHaveProperty("bag");
  expect(view).not.toHaveProperty("used");
});
