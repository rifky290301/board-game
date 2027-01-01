import { describe, expect, test } from "bun:test";
import { clothBonus, createPlayer, patchPoints, scrapCost } from "../../src/batik";
import { scoreGame } from "../../src/batik/engine/scoring";
import { clothOf } from "./helpers";

describe("a patch", () => {
  const points = (row: number, column: number, ...rows: string[]) => patchPoints(clothOf(...rows), row, column);

  test("is worth a point on its own, even with others at its corners", () => {
    expect(points(2, 2, ".....", ".x.x.", "..x..", ".x.x.", ".....")).toBe(1);
  });
  test("is worth the length of its line", () => {
    expect(points(0, 2, ".xxx.", ".....", ".....", ".....", ".....")).toBe(3);
    expect(points(4, 0, ".....", "x....", "x....", "x....", "x....")).toBe(4);
  });
  test("counts for both lines that it is part of", () => {
    expect(points(1, 1, ".x...", "xxx..", ".....", ".....", ".....")).toBe(5);
    expect(points(2, 2, "..x..", "..x..", "xxxxx", "..x..", "..x..")).toBe(10);
  });
  test("does not count patches behind a gap", () => {
    expect(points(0, 0, "xx.xx", ".....", "x....", ".....", ".....")).toBe(2);
  });
});

test("scraps cost more and more, up to seven", () => {
  expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(scrapCost)).toEqual([0, 1, 2, 4, 6, 8, 11, 14, 14]);
});

test("rows, columns and motifs give a bonus when they are complete", () => {
  expect(clothBonus(clothOf("xxxxx", "x....", "x....", "x....", "x...."))).toEqual({
    rows: 1,
    columns: 1,
    motifs: 0,
    bonus: 9,
  });
  // The places of kawung, which is the first motif of the first row.
  expect(clothBonus(clothOf("x....", "...x.", ".x...", "....x", "..x.."))).toMatchObject({ motifs: 1, bonus: 10 });
  expect(clothBonus(clothOf("xxxxx", "xxxxx", "xxxxx", "xxxxx", "xxxxx")).bonus).toBe(10 + 35 + 50);
});

test("more complete rows break a tie, and who is still equal shares the rank", () => {
  const row = { ...createPlayer(), points: 8, cloth: clothOf("xxxxx", ".....", ".....", ".....", ".....") };
  const plain = { ...createPlayer(), points: 10 };
  const last = { ...createPlayer(), points: 3 };
  const ranks = scoreGame([last, plain, row, plain]).map(({ player, rank, total }) => [player, rank, total]);
  expect(ranks).toEqual([[2, 1, 10], [1, 2, 10], [3, 2, 10], [0, 4, 3]]);
});
