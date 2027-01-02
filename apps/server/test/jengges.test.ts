/** A room that plays Jengges, in which everyone takes turns and then looks at the points together. */
import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { GAMES, type Games, type ServerMessage } from "@kj/game";
import type { Action, GameView } from "@kj/game/jengges";
import { Room } from "../src/room";

let room: Room<Games["jengges"]>;

beforeEach(() => void jest.useFakeTimers());
afterEach(() => {
  room.dispose();
  jest.useRealTimers();
});

function open({ people, bots = 0, turnSeconds, target = 500 }: { people: number; bots?: number; turnSeconds: number; target?: number }) {
  room = new Room("TESTS", GAMES.jengges, { target }, { botDelayMs: 1000, graceMs: 15_000 });
  const joined = Array.from({ length: people }, (_, i) => {
    let view: GameView | null = null;
    const send = (message: ServerMessage) => {
      if (message.type === "room") view = message.room.game as GameView | null;
    };
    const seat = room.addPerson(`Peronda ${i}`, { send });
    return { seat, view: () => view!, act: (action: Action) => room.act(seat, room.game!.turn, action) };
  });
  for (let i = 0; i < bots; i++) room.addBot("medium");
  room.setTurnSeconds(turnSeconds);
  room.start();
  return joined;
}

test("takes up to four players, and the settings of the room count", () => {
  open({ people: 2, turnSeconds: 0, target: 1000 });
  expect(room.game!).toMatchObject({ target: 1000, takeLimit: 2 });
  room.dispose();
  room = new Room("TESTS", GAMES.jengges);
  for (let i = 0; i < 4; i++) room.addBot("easy");
  expect(() => room.addBot("easy")).toThrow("roomFull");
  expect(() => room.setSettings({ take: 9 })).toThrow("badMessage");
  expect(() => room.setSettings({ hand: 11 })).toThrow("badMessage");
});

test("the others see that someone draws, but not which card", () => {
  const people = open({ people: 2, turnSeconds: 0 });
  const current = room.game!.current;
  const [me, other] = [people[current]!, people[1 - current]!];
  expect(() => other.act({ type: "draw" })).toThrow("notYourTurn");
  me.act({ type: "draw" });
  const drawn = me.view().you.hand.at(-1)!;
  expect(other.view().players[current]!.handCount).toBe(8);
  expect(other.view().log.at(-1)).toEqual({ type: "draw", player: current, seq: 2 });
  me.act({ type: "discard", card: drawn });
  expect(other.view()).toMatchObject({ current: 1 - current, pile: [drawn] });
});

test("a bot finishes the turn of someone whose time is up", () => {
  const people = open({ people: 2, turnSeconds: 30 });
  const { current, turn } = room.game!;
  people[current]!.act({ type: "draw" });
  // The first turn of a round also has time for dealing.
  jest.advanceTimersByTime(34_000);
  expect(room.game!.turn).toBe(turn);
  jest.advanceTimersByTime(1_500);
  expect(room.game!.turn).toBe(turn + 1);
});

test("the next round waits for everyone, but not forever", () => {
  const people = open({ people: 2, turnSeconds: 60 });
  // Both play themselves, so that no bot answers for them.
  while (room.game!.phase === "playing") {
    const { act, view } = people[room.game!.current]!;
    act(GAMES.jengges.chooseBotAction(view(), "medium", Math.random));
  }
  expect(room.game!.phase).toBe("scoring");
  people[0]!.act({ type: "ready" });
  jest.advanceTimersByTime(25_000);
  expect(room.game!.phase).toBe("scoring");
  jest.advanceTimersByTime(6_000);
  expect(room.game!).toMatchObject({ phase: "playing", round: 2 });
});

test("bots play a whole game with someone who never answers", () => {
  open({ people: 1, bots: 3, turnSeconds: 30, target: 250 });
  for (let seconds = 0; seconds < 7200 && room.game!.phase !== "finished"; seconds++) jest.advanceTimersByTime(1000);
  expect(room.game!.results).toHaveLength(4);
  room.backToLobby();
  expect(room.game).toBeNull();
});
