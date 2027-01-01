/** A room that plays the batik game, in which everyone takes turns. */
import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { GAMES, type Games, type ServerMessage } from "@kj/game";
import type { Action, GameView } from "@kj/game/batik";
import { Room } from "../src/room";

let room: Room<Games["batik"]>;

beforeEach(() => void jest.useFakeTimers());
afterEach(() => {
  room.dispose();
  jest.useRealTimers();
});

function open({ people, bots = 0, turnSeconds }: { people: number; bots?: number; turnSeconds: number }) {
  room = new Room("TESTS", GAMES.batik, {}, { botDelayMs: 1000, graceMs: 15_000 });
  const joined = Array.from({ length: people }, (_, i) => {
    let view: GameView | null = null;
    const send = (message: ServerMessage) => {
      if (message.type === "room") view = message.room.game as GameView | null;
    };
    const seat = room.addPerson(`Pembatik ${i}`, { send });
    return { seat, view: () => view!, act: (action: Action) => room.act(seat, room.game!.turn, action) };
  });
  for (let i = 0; i < bots; i++) room.addBot("medium");
  room.setTurnSeconds(turnSeconds);
  room.start();
  return joined;
}

/** Puts all patches of the first motif on the first tray with the scraps. */
const simple = ({ trays }: GameView): Action => {
  const from = trays.findIndex((tray) => tray.length > 0);
  return { type: "take", from, motif: trays[from]![0]!, rack: null };
};

test("takes up to four players", () => {
  open({ people: 2, turnSeconds: 0 });
  room.dispose();
  room = new Room("TESTS", GAMES.batik);
  for (let i = 0; i < 4; i++) room.addBot("easy");
  expect(() => room.addBot("easy")).toThrow("roomFull");
});

test("a move reaches everyone, and only counts in your own turn", () => {
  const people = open({ people: 2, turnSeconds: 0 });
  const current = room.game!.current;
  const [me, other] = [people[current]!, people[1 - current]!];
  expect(() => other.act(simple(other.view()))).toThrow("notYourTurn");
  me.act(simple(me.view()));
  expect(other.view()).toMatchObject({ turn: 2, current: 1 - current });
  expect(other.view().log.at(-1)).toMatchObject({ type: "take", player: current });
  expect(JSON.stringify(other.view())).not.toContain('"bag"');
});

test("a bot makes the move of someone whose time is up", () => {
  open({ people: 2, turnSeconds: 30 });
  const { current } = room.game!;
  jest.advanceTimersByTime(29_000);
  expect(room.game!.turn).toBe(1);
  jest.advanceTimersByTime(1_500);
  expect(room.game!).toMatchObject({ turn: 2, current: 1 - current });
});

test("bots play a whole game with someone who never answers", () => {
  open({ people: 1, bots: 3, turnSeconds: 30 });
  for (let seconds = 0; seconds < 3600 && room.game!.phase !== "finished"; seconds++) jest.advanceTimersByTime(1000);
  expect(room.game!.results).toHaveLength(4);
  room.backToLobby();
  expect(room.game).toBeNull();
});
