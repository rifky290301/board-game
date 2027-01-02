import { describe, expect, test } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { CARD_COUNT, HAND_SIZES, takeOptions } from "../../src/jengges";
import { createGame, mustAct, viewFor } from "../../src/jengges/engine/game";
import { seatIn } from "../../src/jengges/engine/moves";
import { jenggesGame } from "../../src/jengges/module";
import { act, allCards, card, cards, expectError, gameWith, rng } from "./helpers";

const LOOSE = "2c 5d 8s 10h";

describe("dealing", () => {
  test("everyone gets as many cards as the room wants and the discards start empty", () => {
    for (const playerCount of [2, 3, 4]) {
      for (const handSize of HAND_SIZES) {
        const state = createGame({ playerCount, target: 500, handSize, take: 4, rng });
        expect(state.players.map(({ hand }) => hand.length)).toEqual(Array(playerCount).fill(handSize));
        expect(state).toMatchObject({ pile: [], takeLimit: playerCount, phase: "playing", drawn: false });
        expect(new Set(allCards(state)).size).toBe(CARD_COUNT);
      }
    }
    expect(() => createGame({ playerCount: 5, target: 500, handSize: 7, take: 4, rng })).toThrow();
  });

  test("settings have defaults and refuse anything else", () => {
    expect(jenggesGame.settings.safeParse({})).toMatchObject({ data: { target: 500, hand: 7, take: 4 } });
    for (const wrong of [{ target: 300 }, { take: 0 }, { take: 5 }, { hand: 3 }, { hand: 11 }]) {
      expect(jenggesGame.settings.safeParse(wrong).success).toBe(false);
    }
  });
});

describe("a turn", () => {
  test("is one card in and one card out", () => {
    const start = gameWith({ hands: [LOOSE, "3c 6d 9s Kh"], next: "7c" });
    expectError("drawFirst", () => act(start, 0, { type: "discard", card: card("2c") }));
    expectError("notYourTurn", () => act(start, 1, { type: "draw" }));
    const drawn = act(start, 0, { type: "draw" });
    expect(drawn.players[0]!.hand).toEqual(cards(`${LOOSE} 7c`));
    expect(drawn.turn).toBe(start.turn);
    expectError("alreadyDrawn", () => act(drawn, 0, { type: "draw" }));
    expectError("cardNotInHand", () => act(drawn, 0, { type: "discard", card: card("3c") }));
    const done = act(drawn, 0, { type: "discard", card: card("10h") });
    expect(done).toMatchObject({ current: 1, drawn: false, turn: start.turn + 1, pile: cards("10h") });
  });

  test("cards from the hand can go on the table, but never the last one", () => {
    const state = gameWith({ hands: ["3h 4h 5h 6h", LOOSE] });
    expectError("keepOneCard", () => act(state, 0, { type: "show", cards: cards("3h 4h 5h 6h") }));
    expectError("notACombination", () => act(state, 0, { type: "show", cards: cards("3h 4h 6h") }));
    expectError("notACombination", () => act(state, 0, { type: "show", cards: cards("3h 3h 4h 5h") }));
    const shown = act(state, 0, { type: "show", cards: cards("3h 4h 5h") });
    expect(shown.players[0]).toMatchObject({ hand: cards("6h"), shown: [{ kind: "run", cards: cards("3h 4h 5h") }] });
    expectError("notACombination", () => act(shown, 0, { type: "show", cards: cards("6h") }));
  });
});

describe("taking discards", () => {
  const take = (count: number, text: string) => ({ type: "take", count, cards: cards(text) }) as const;

  test("the deepest card goes on the table in a combination, the others to the hand", () => {
    const state = gameWith({ hands: ["3h 4h 9s Kd", LOOSE], pile: "Qc 5h 7d" });
    const after = act(state, 0, take(2, "3h 4h 5h"));
    expect(after.pile).toEqual(cards("Qc"));
    expect(after.players[0]).toMatchObject({ hand: cards("9s Kd 7d"), shown: [{ cards: cards("3h 4h 5h") }] });
    expect(after.drawn).toBe(true);
    expect(after.log.at(-1)).toMatchObject({ type: "take", player: 0, cards: cards("5h 7d") });
  });

  test("is refused without a good reason", () => {
    const state = gameWith({ hands: ["3h 4h 9s 6h", LOOSE], pile: "Qc 5h 7d" });
    expectError("deepestCardFirst", () => act(state, 0, take(2, "3h 4h 7d")));
    expectError("notACombination", () => act(state, 0, take(1, "3h 4h 7d")));
    expectError("cardNotInHand", () => act(state, 0, take(1, "3h 4h 5h")));
    expectError("tooManyDiscards", () => act(state, 0, take(4, "3h 4h 5h")));
    const drawn = { ...state, drawn: true };
    expectError("alreadyDrawn", () => act(drawn, 0, take(2, "3h 4h 5h")));
  });

  test("never more at once than the room allows, or than there are players", () => {
    const hands = ["3h 4h 9s 6d", LOOSE];
    const pile = "5h Qc 7d";
    expectError("tooManyDiscards", () => act(gameWith({ hands, pile }), 0, take(3, "3h 4h 5h")));
    const three = [...hands, "2d 4s 6c 8d"];
    expect(act(gameWith({ hands: three, pile }), 0, take(3, "3h 4h 5h")).pile).toEqual([]);
    expectError("tooManyDiscards", () => act(gameWith({ hands: three, pile, take: 2 }), 0, take(3, "3h 4h 5h")));
  });

  test("a combination needs two cards from the hand", () => {
    const one = gameWith({ hands: ["6h 2c 5d 9s", LOOSE], pile: "7h 8h" });
    expectError("needsTwoHandCards", () => act(one, 0, take(2, "6h 7h 8h")));
    expect(takeOptions(seatIn(one, 0), 2)).toEqual([]);
    const none = gameWith({ hands: [LOOSE, "2d 4s 6c 8d", "2s 4d 6s 8c"], pile: "3h 4h 5h" });
    expectError("needsTwoHandCards", () => act(none, 0, take(3, "3h 4h 5h")));
    // With two of them, more than one discard can go in. A joker is a card like any other.
    for (const hand of ["5h 6h 2c 9s", "6h * 2c 9s"]) {
      const two = gameWith({ hands: [hand, LOOSE], pile: "7h 8h" });
      const mine = hand.split(" ").slice(0, 2).join(" ");
      expect(act(two, 0, take(2, `${mine} 7h 8h`)).players[0]!.shown[0]!.cards).toHaveLength(4);
    }
  });

  test("a set needs a run on the table first", () => {
    const hands = ["Js Jh 9s 6d", LOOSE];
    expectError("runFirst", () => act(gameWith({ hands, pile: "Jc" }), 0, take(1, "Js Jh Jc")));
    const withRun = gameWith({ hands, pile: "Jc", shown: [["3h 4h 5h"]] });
    expect(act(withRun, 0, take(1, "Js Jh Jc")).players[0]!.shown).toHaveLength(2);
    // A run that is still hidden counts as soon as it is shown, in the same turn.
    const hidden = gameWith({ hands: ["3h 4h 5h Js Jh 9s", LOOSE], pile: "Jc" });
    const opened = act(hidden, 0, { type: "show", cards: cards("3h 4h 5h") });
    expect(act(opened, 0, take(1, "Js Jh Jc")).players[0]!.hand).toEqual(cards("9s"));
  });

  test("a combination on the table takes no more cards", () => {
    const shown = [["3h 4h 5h 6h"]];
    const state = gameWith({ hands: ["9s 2c", LOOSE], pile: "7h", shown });
    expect(takeOptions(seatIn(state, 0), 1)).toEqual([]);
    expectError("cardNotInHand", () => act(state, 0, take(1, "5h 6h 7h")));
    expectError("notACombination", () => act(state, 0, take(1, "7h")));
    // The same card is welcome in a new combination, which stays apart.
    const other = act(gameWith({ hands: ["8h 9h 2c", LOOSE], pile: "7h", shown }), 0, take(1, "7h 8h 9h"));
    expect(other.players[0]!.shown.map((combo) => combo.cards)).toEqual([cards("3h 4h 5h 6h"), cards("7h 8h 9h")]);
  });

  test("the options are exactly the legal ones, without a joker where possible", () => {
    const state = gameWith({ hands: ["3h 4h * 6h", LOOSE], pile: "5h" });
    const options = takeOptions(seatIn(state, 0), 1);
    expect(options[0]!.cards).toEqual(cards("3h 4h 6h 5h"));
    for (const { count, cards } of options) act(state, 0, { type: "take", count, cards });
    expect(takeOptions(seatIn(state, 0), 2)).toEqual([]);
  });
});

describe("closing", () => {
  test("only after drawing, when everything else is in a combination", () => {
    const state = gameWith({ hands: ["3h 4h 5h Jh", "Ks Kc Kd 2c"], next: "6h" });
    expectError("drawFirst", () => act(state, 0, { type: "close", card: card("Jh") }));
    const drawn = act(state, 0, { type: "draw" });
    expectError("cannotClose", () => act(drawn, 0, { type: "close", card: card("6h") }));
    const closed = act(drawn, 0, { type: "close", card: card("Jh") });
    expect(closed.phase).toBe("scoring");
    // 3 + 4 + 5 + 6, and ten times the jack. The kings count although they were hidden.
    expect(closed.outcome).toMatchObject({
      closer: 0,
      card: card("Jh"),
      scores: [
        { plus: 18, minus: 0, bonus: 100, points: 118 },
        { plus: 30, minus: 2, bonus: 0, points: 28 },
      ],
    });
    expect(closed.players.map(({ total }) => total)).toEqual([118, 28]);
    expect(closed.history).toEqual([[118, 28]]);
  });

  test("cards that would fit on the table still have to go", () => {
    const state = gameWith({ hands: ["7h 9s", LOOSE], shown: [["3h 4h 5h 6h"]], drawn: true });
    for (const last of ["7h", "9s"]) expectError("cannotClose", () => act(state, 0, { type: "close", card: card(last) }));
    const over = act({ ...state, stock: [] }, 0, { type: "discard", card: card("9s") });
    expect(over.outcome!.scores[0]).toMatchObject({ left: cards("7h"), plus: 18, minus: 7 });
  });

  test("a joker closes for the most, and also fills a gap", () => {
    const state = gameWith({ hands: ["3h 4h 5h 6h *", LOOSE], drawn: true });
    expect(act(state, 0, { type: "close", card: 52 }).outcome!.scores[0]).toMatchObject({ plus: 18, bonus: 250 });
    const gap = gameWith({ hands: ["3h 4h * 6h Ks", LOOSE], drawn: true });
    expect(act(gap, 0, { type: "close", card: card("Ks") }).outcome!.scores[0]).toMatchObject({ plus: 38, bonus: 100 });
  });

  test("cards left in the hand can cost more than the combinations bring", () => {
    const state = gameWith({ hands: ["3h 4h 5h 6h Jh", "As Ad 9c 4c"], drawn: true });
    expect(act(state, 0, { type: "close", card: card("Jh") }).players[1]!.total).toBe(-43);
  });

  test("when the closed pile is empty, the round ends without a closing card", () => {
    const state = { ...gameWith({ hands: ["3h 4h 5h Jh 2c", LOOSE], drawn: true }), stock: [] };
    const over = act(state, 0, { type: "discard", card: card("2c") });
    expect(over).toMatchObject({ phase: "scoring", outcome: { closer: null, card: null } });
    expect(over.outcome!.scores[0]).toMatchObject({ plus: 12, minus: 10, bonus: 0, points: 2 });
  });
});

describe("rounds", () => {
  const close = { type: "close", card: card("Jh") } as const;
  const hands = ["3h 4h 5h 6h Jh", LOOSE, "As Ad 9c 4c"];

  test("the next one starts when everyone is ready, and the loser shuffles", () => {
    let state = act(gameWith({ hands, drawn: true }), 0, close);
    expectError("roundOver", () => act(state, 1, { type: "draw" }));
    expect([0, 1, 2].map((player) => mustAct(state, player))).toEqual([true, true, true]);
    state = act(state, 1, { type: "ready" });
    expect([0, 1, 2].map((player) => mustAct(state, player))).toEqual([true, false, true]);
    state = act(act(state, 0, { type: "ready" }), 2, { type: "ready" });
    // Player 2 lost the most, so the first player is the one after them.
    expect(state).toMatchObject({ phase: "playing", round: 2, starter: 0, current: 0, outcome: null });
    expect(state.log.at(-1)).toMatchObject({ type: "round", shuffler: 2 });
    expect(state.players.map(({ total }) => total)).toEqual([118, -25, -43]);
    expect(new Set(allCards(state)).size).toBe(CARD_COUNT);
    expectError("roundNotOver", () => act(state, 0, { type: "ready" }));
  });

  test("the game ends at the target, with everyone in order", () => {
    const state = gameWith({ hands, drawn: true });
    state.players[0]!.total = 400;
    const over = act(state, 0, close);
    expect(over.phase).toBe("finished");
    expect(over.results).toEqual([
      { player: 0, rank: 1, total: 518, closes: 1 },
      { player: 1, rank: 2, total: -25, closes: 0 },
      { player: 2, rank: 3, total: -43, closes: 0 },
    ]);
    expectError("gameFinished", () => act(over, 0, { type: "ready" }));
  });

  test("with the same points, more closed rounds win", () => {
    const state = gameWith({ hands: ["3h 4h 5h 6h Jh", "Ks Kc Kd 2c"], drawn: true });
    state.players[0]!.total = 400;
    state.players[1]!.total = 490;
    const over = act(state, 0, close);
    expect(over.results!.map(({ player, total, rank }) => [player, total, rank])).toEqual([[0, 518, 1], [1, 518, 2]]);
  });
});

test("nobody can see the cards of the others, until the round is over", () => {
  const state = gameWith({ hands: ["3h 4h 5h 6h Jh", "Ks Kc Kd 2c"], drawn: true });
  const view = viewFor(state, 0);
  expect(view.you.hand).toEqual(state.players[0]!.hand);
  expect(view.players[1]).toEqual({ total: 0, shown: [], closes: 0, handCount: 4 });
  expect(view).not.toHaveProperty("stock");
  expect(JSON.stringify(view)).not.toContain('"hand":[12');
  const closed = viewFor(act(state, 0, { type: "close", card: card("Jh") }), 0);
  expect(closed.outcome!.scores[1]!.left).toEqual(cards("2c"));
});

test("bots of every level play whole games without an illegal move or a lost card", () => {
  const random = seededRng(3);
  for (const level of ["easy", "medium", "hard"] as const) {
    for (const playerCount of [2, 4]) {
      // With ten cards, hard bots think for too long to test it here.
      const hand = level === "hard" ? 7 : 10;
      let state = jenggesGame.create({ target: 250, hand, take: 4 }, playerCount, random);
      for (let moves = 0; state.phase !== "finished"; moves++) {
        expect(moves).toBeLessThan(5000);
        const player = state.players.findIndex((_, i) => jenggesGame.mustAct(state, i));
        const action = jenggesGame.chooseBotAction(jenggesGame.viewFor(state, player), level, random);
        expect(jenggesGame.action.safeParse(action).success).toBe(true);
        const before = state;
        state = jenggesGame.apply(state, player, action, random);
        if (action.type === "take") {
          const { hand } = before.players[player]!;
          expect(action.cards.filter((each) => hand.includes(each)).length).toBeGreaterThanOrEqual(2);
        }
        if (state.round === before.round) {
          // What lies on the table stays as it is for the rest of the round.
          state.players.forEach(({ shown }, i) => {
            const was = before.players[i]!.shown;
            expect(shown.slice(0, was.length)).toEqual(was);
          });
        }
        const all = allCards(state);
        expect(all.length).toBe(CARD_COUNT);
        expect(new Set(all).size).toBe(CARD_COUNT);
      }
    }
  }
});

test("simple moves are always possible", () => {
  const random = seededRng(5);
  let state = jenggesGame.create({ target: 250, hand: 5, take: 4 }, 3, random);
  for (let moves = 0; moves < 400 && state.phase !== "finished"; moves++) {
    // Every round deals the same number of cards.
    if (state.log.at(-1)!.type === "round") expect(state.players.map(({ hand }) => hand.length)).toEqual([5, 5, 5]);
    const player = state.players.findIndex((_, i) => jenggesGame.mustAct(state, i));
    state = jenggesGame.apply(state, player, jenggesGame.fallbackActions(state, player)[0]!, random);
  }
  expect(state.round).toBeGreaterThan(1);
});
