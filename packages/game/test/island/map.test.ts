import { describe, expect, test } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { chances, createLand, TILE_COUNTS } from "../../src/island/land";
import { MAP_IDS, MAPS } from "../../src/island/map";
import { islandGame } from "../../src/island/module";
import { RESOURCES, type Terrain } from "../../src/island/types";

describe.each([...MAP_IDS])("the %s", (map) => {
  const { tiles, spots, paths, coast, lagoon, harbourPaths } = MAPS[map];

  test("is one piece with as many tiles as the others", () => {
    expect(tiles).toHaveLength(22);
    const found = new Set([0]);
    for (const id of found) for (const next of tiles[id]!.neighbours) found.add(next);
    expect(found.size).toBe(tiles.length);
    // Euler: one piece, minus one for water in the middle.
    expect(spots.length - paths.length + tiles.length).toBe(lagoon.length > 0 ? 0 : 1);
  });

  test("links spots, paths and tiles both ways", () => {
    for (const { id, spots: ends, tiles: sides } of paths) {
      expect(sides.length === 1 || sides.length === 2).toBe(true);
      for (const spot of ends) expect(spots[spot]!.paths).toContain(id);
    }
    for (const { id, paths: ways, neighbours } of spots) {
      expect(ways.length === 2 || ways.length === 3).toBe(true);
      for (const next of neighbours) expect(spots[next]!.neighbours).toContain(id);
    }
  });

  test("has shores that go all the way around", () => {
    const shore = paths.filter(({ tiles: sides }) => sides.length === 1).map(({ id }) => id);
    expect([...coast, ...lagoon].sort((a, b) => a - b)).toEqual(shore);
    for (const walk of [coast, lagoon]) {
      walk.forEach((path, i) => {
        const next = paths[walk[(i + 1) % walk.length]!]!.spots;
        expect(paths[path]!.spots.filter((spot) => next.includes(spot))).toHaveLength(1);
      });
    }
  });

  test("has harbours with room for their signs", () => {
    expect(new Set(harbourPaths.flatMap((path) => paths[path]!.spots)).size).toBe(16);
    // The signs float a good half side away from the coast.
    const signs = harbourPaths.map((path) => {
      const [a, b] = paths[path]!.spots.map((spot) => spots[spot]!);
      const land = tiles[paths[path]!.tiles[0]!]!;
      const middle = { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 };
      const length = Math.hypot(middle.x - land.x, middle.y - land.y);
      return { x: middle.x + (0.66 * (middle.x - land.x)) / length, y: middle.y + (0.66 * (middle.y - land.y)) / length };
    });
    signs.forEach((sign, i) => {
      for (const tile of tiles) expect(Math.hypot(sign.x - tile.x, sign.y - tile.y)).toBeGreaterThan(1.5);
      // They are wider than high.
      for (const other of signs.slice(i + 1)) expect(Math.hypot((sign.x - other.x) / 1.3, sign.y - other.y)).toBeGreaterThan(1.7);
    });
  });

  test("always gets a complete and fair land", () => {
    for (let seed = 0; seed < 150; seed++) {
      const { terrain, numbers, harbours } = createLand(map, seededRng(seed));
      for (const kind of Object.keys(TILE_COUNTS) as Terrain[]) {
        expect(terrain.filter((each) => each === kind)).toHaveLength(TILE_COUNTS[kind]);
      }
      expect(numbers.map((number) => number === null)).toEqual(terrain.map((kind) => kind === "volcano"));
      expect(numbers).not.toContain(7);
      for (const { id, neighbours } of tiles) {
        if (chances(numbers[id]!) < 5) continue;
        for (const next of neighbours) expect(chances(numbers[next]!)).toBeLessThan(5);
      }
      expect(new Set(harbours.flatMap(({ resource }) => resource ?? [])).size).toBe(RESOURCES.length);
    }
  });

  test("can be played to the end", () => {
    const rng = seededRng(11);
    let state = islandGame.create({ map }, 4, rng);
    expect(state.land.map).toBe(map);
    for (let step = 0; state.phase !== "finished"; step++) {
      expect(step).toBeLessThan(5000);
      const player = state.hands.findIndex((_, i) => islandGame.mustAct(state, i));
      const action = islandGame.chooseBotAction(islandGame.viewFor(state, player), "medium", rng);
      expect(islandGame.action.safeParse(action).success).toBe(true);
      state = islandGame.apply(state, player, action, rng);
    }
  });

  test("refuses places that only a larger map has", () => {
    const state = islandGame.create({ map }, 3, seededRng(2));
    const settle = (spot: number) => () =>
      islandGame.apply(state, state.current, { type: "settle", spot, path: 0 }, seededRng(1));
    expect(settle(spots.length)).toThrow("noRoadThere");
    const trading = { ...state, phase: "trade" as const };
    for (const piece of ["road", "village", "town"] as const) {
      const build = () => islandGame.apply(trading, state.current, { type: "build", piece, at: paths.length }, seededRng(1));
      expect(build).toThrow("noRoadThere");
    }
  });
});

test("the shape is a setting, and can be left to chance", () => {
  const parsed = islandGame.settings.safeParse({});
  expect(parsed.success && parsed.data).toEqual({ map: "crescent" });
  expect(islandGame.settings.safeParse({ map: "hexagon" }).success).toBe(false);
  const found = new Set(Array.from({ length: 60 }, (_, seed) => islandGame.create({ map: "random" }, 3, seededRng(seed)).land.map));
  expect([...found].sort()).toEqual([...MAP_IDS].sort());
});
