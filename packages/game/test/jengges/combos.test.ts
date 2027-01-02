import { describe, expect, test } from "bun:test";
import { Arranger, comboOf, createDeck, totalValue, valueOf, type Card, type Combo } from "../../src/jengges";
import { shuffle } from "../../src/core/rng";
import { card, cards, rng } from "./helpers";

const read = (text: string) => comboOf(cards(text));

describe("combinations", () => {
  test("a run has at least three cards of one suit in a row", () => {
    expect(read("5h 3h 4h")).toEqual({ kind: "run", cards: cards("3h 4h 5h") });
    expect(read("3h 4h")).toBeNull();
    expect(read("3h 4h 5s")).toBeNull();
    expect(read("3h 4h 6h")).toBeNull();
    expect(read("3h 3h 4h 5h")).toBeNull();
    expect(read("3h 4h 5h 6h 7h")?.kind).toBe("run");
  });

  test("the ace is low or high, but not both", () => {
    expect(read("3s As 2s")?.cards).toEqual(cards("As 2s 3s"));
    expect(read("As Ks Qs")?.cards).toEqual(cards("Qs Ks As"));
    expect(read("Ks As 2s")).toBeNull();
  });

  test("only pictures and aces make a set", () => {
    for (const rank of ["J", "Q", "K", "A"]) expect(read(`${rank}s ${rank}h ${rank}c`)?.kind).toBe("set");
    expect(read("7s 7h 7c")).toBeNull();
    expect(read("Js Qh Kc")).toBeNull();
    expect(read("Js Jh Jc Jd")?.cards).toHaveLength(4);
  });

  test("a joker fills any place", () => {
    expect(read("3h * 5h")?.cards).toEqual(cards("3h * 5h"));
    expect(read("3h 4h *")?.cards).toEqual(cards("3h 4h *"));
    expect(read("Kh Ah *")?.cards).toEqual(cards("* Kh Ah"));
    expect(read("3h * ** 6h")?.cards).toEqual(cards("3h * ** 6h"));
    expect(read("3h * 6h")).toBeNull();
    expect(read("Js Jh *")?.kind).toBe("set");
    // There are only four jacks, so a joker cannot be the fifth.
    expect(read("Js Jh Jc Jd *")).toBeNull();
    expect(read("7h * **")?.kind).toBe("run");
  });

  test("a whole suit is one run, and no longer", () => {
    expect(read("As 2s 3s 4s 5s 6s 7s 8s 9s 10s Js Qs Ks")?.cards).toHaveLength(13);
    expect(read("As 2s 3s 4s 5s 6s 7s 8s 9s 10s Js Qs Ks *")).toBeNull();
  });

  test("values", () => {
    expect(["2h", "10h", "Jh", "Qh", "Kh", "Ah", "*"].map((name) => valueOf(card(name)))).toEqual([2, 10, 10, 10, 10, 15, 25]);
  });
});

describe("arranging a hand", () => {
  const arrange = (hand: string, shown: string[] = []) => {
    const combos = shown.map((text) => read(text)!);
    return new Arranger(cards(hand), combos);
  };

  test("finds the combinations that are worth the most", () => {
    // The jack of hearts is worth as much in the run, but then the other jacks are left.
    const best = arrange("9h 10h Jh Js Jc Jd 2s").arrange();
    expect(best.left).toEqual(cards("2s"));
    expect(best.plus).toBe(19 + 40 - 0);
    expect(best.minus).toBe(2);
  });

  test("counts what is on the table, but adds nothing to it", () => {
    const arranger = arrange("6h 7h 9c", ["3h 4h 5h"]);
    expect(arranger.arrange()).toMatchObject({ combos: [{ cards: cards("3h 4h 5h") }], left: cards("6h 7h 9c"), plus: 12, minus: 22 });
    expect(arranger.score()).toBe(-10);
  });

  test("knows which cards can close", () => {
    expect(arrange("3h 4h 5h Jh").closers()).toEqual(cards("Jh"));
    expect(arrange("3h 4h 5h 6h Jh").closers()).toEqual(cards("Jh"));
    expect(arrange("3h 4h 5h 6h").closers()).toEqual(cards("3h 6h"));
    expect(arrange("3h 4h 5h 9s Jh").closers()).toEqual([]);
    expect(arrange("3h 4h 5h *").closers()).toEqual(cards("3h 4h 5h *"));
    expect(arrange("8c", ["3h 4h 5h"]).closers()).toEqual(cards("8c"));
    expect(arrange("6h 8c", ["3h 4h 5h"]).closers()).toEqual([]);
  });

  test("agrees with trying out every division", () => {
    for (let i = 0; i < 150; i++) {
      const deck = shuffle(createDeck(), rng);
      // Two suits and the jokers, so that much fits together.
      const hand = deck.filter((each) => each < 26 || each >= 52).slice(0, 7);
      const arranger = new Arranger(hand, []);
      const best = arranger.arrange();
      expect(best.plus).toBe(bestPlus(hand));
      expect(arranger.score()).toBe(best.plus - best.minus);
      expect([...best.combos.flatMap((combo) => combo.cards), ...best.left].sort()).toEqual([...hand].sort());
    }
  });
});

/** Slow but simple: puts the first card in every possible combination, or leaves it out. */
function bestPlus(hand: Card[]): number {
  if (hand.length < 3) return 0;
  const [first, ...rest] = hand as [Card, ...Card[]];
  let best = bestPlus(rest);
  for (let mask = 0; mask < 1 << rest.length; mask++) {
    const chosen = rest.filter((_, i) => mask & (1 << i));
    const combo: Combo | null = comboOf([first, ...chosen]);
    if (combo) best = Math.max(best, totalValue(combo.cards) + bestPlus(rest.filter((each) => !chosen.includes(each))));
  }
  return best;
}
