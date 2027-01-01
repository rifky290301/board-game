import { describe, expect, test } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { chances, createLand, TILE_COUNTS } from "../../src/island/land";
import { COAST, HARBOUR_PATHS, PATHS, SPOTS, TILES } from "../../src/island/map";
import { RESOURCES, type Terrain } from "../../src/island/types";

describe("the shape of the island", () => {
  test("is one piece without holes", () => {
    expect(TILES).toHaveLength(22);
    // Euler: this only holds for a single piece without a lake in it.
    expect(SPOTS.length - PATHS.length + TILES.length).toBe(1);
    const found = new Set([0]);
    for (const id of found) for (const next of TILES[id]!.neighbours) found.add(next);
    expect(found.size).toBe(TILES.length);
  });

  test("links spots, paths and tiles both ways", () => {
    for (const { id, spots, tiles } of PATHS) {
      expect(tiles.length === 1 || tiles.length === 2).toBe(true);
      for (const spot of spots) expect(SPOTS[spot]!.paths).toContain(id);
    }
    for (const { id, paths, neighbours } of SPOTS) {
      expect(paths.length === 2 || paths.length === 3).toBe(true);
      for (const next of neighbours) expect(SPOTS[next]!.neighbours).toContain(id);
    }
  });

  test("has a coast that goes all the way around, with harbours apart from each other", () => {
    expect(new Set(COAST).size).toBe(PATHS.filter(({ tiles }) => tiles.length === 1).length);
    const spots = HARBOUR_PATHS.flatMap((path) => PATHS[path]!.spots);
    expect(new Set(spots).size).toBe(2 * HARBOUR_PATHS.length);
  });
});

test("every land is complete and fair", () => {
  for (let seed = 0; seed < 300; seed++) {
    const { terrain, numbers, harbours } = createLand(seededRng(seed));
    for (const kind of Object.keys(TILE_COUNTS) as Terrain[]) {
      expect(terrain.filter((each) => each === kind)).toHaveLength(TILE_COUNTS[kind]);
    }
    expect(numbers.map((number) => number === null)).toEqual(terrain.map((kind) => kind === "volcano"));
    expect(numbers).not.toContain(7);
    for (const { id, neighbours } of TILES) {
      if (chances(numbers[id]!) < 5) continue;
      for (const next of neighbours) expect(chances(numbers[next]!)).toBeLessThan(5);
    }
    expect(new Set(harbours.flatMap(({ resource }) => resource ?? [])).size).toBe(RESOURCES.length);
  }
});
