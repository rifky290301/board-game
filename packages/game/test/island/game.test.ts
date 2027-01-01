import { expect, test } from "bun:test";
import { applyAction, createGame, mustAct, viewFor } from "../../src/island/game";
import { ROUNDS } from "../../src/island/types";

test("turns go around the table until the last round is over", () => {
  let state = createGame(3);
  for (let turn = 0; turn < ROUNDS * 3; turn++) {
    expect([0, 1, 2].filter((player) => mustAct(state, player))).toEqual([turn % 3]);
    state = applyAction(state, turn % 3, { type: "endTurn" });
  }
  expect(state.phase).toBe("finished");
  expect(mustAct(state, state.current)).toBe(false);
  expect(() => applyAction(state, state.current, { type: "endTurn" })).toThrow("gameFinished");
});

test("only the current player can act", () => {
  expect(() => applyAction(createGame(4), 1, { type: "endTurn" })).toThrow("notYourTurn");
});

test("needs 3 or 4 players", () => {
  expect(() => createGame(2)).toThrow();
  expect(() => createGame(5)).toThrow();
  expect(viewFor(createGame(4), 2).you.index).toBe(2);
});
