/** Offers and the 7, where the game waits for more than one person, tried with the island game. */
import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { GAMES, type Games, type ServerMessage } from "@kj/game";
import { goods, MAP_IDS, type Action, type GameState, type GameView } from "@kj/game/island";
import { Room, type Seat } from "../src/room";

const PACE = { botDelayMs: 1000, graceMs: 15_000 };
let room: Room<Games["island"]>;

beforeEach(() => void jest.useFakeTimers());
afterEach(() => {
  room.dispose();
  jest.useRealTimers();
});

interface Person {
  seat: Seat;
  act(action: Action): void;
  readonly view: GameView;
  readonly timeLeftMs: number | null;
}

/** Three people, and maybe a bot. The first one is about to trade, unless `changes` say otherwise. */
function start(changes: Partial<GameState>, bots = 0): Person[] {
  room = new Room("TESTS", GAMES.island, {}, PACE);
  const people = [0, 1, 2].map((i): Person => {
    let last: { game: unknown; timeLeftMs: number | null };
    const send = (message: ServerMessage) => {
      if (message.type === "room") last = message.room;
    };
    const seat = room.addPerson(`Juragan ${i}`, { send });
    return {
      seat,
      act: (action) => room.act(seat, room.game!.turn, action),
      get view() {
        return last.game as GameView;
      },
      get timeLeftMs() {
        return last.timeLeftMs;
      },
    };
  });
  for (let i = 0; i < bots; i++) room.addBot("medium");
  room.start();
  Object.assign(room.game!, { phase: "trade", current: 0, turn: 20, ...changes });
  // Lets the room notice the change, which starts the clock.
  room.takeOver(people[0]!.seat);
  return people;
}

const give = goods({ teak: 1 });
const take = goods({ iron: 1 });
const hands = [goods({ teak: 1 }), goods({ iron: 1 }), goods({ iron: 1 })];

test("everyone can answer an offer at the same time", () => {
  const [a, b, c] = start({ hands });
  a!.act({ type: "propose", give, take });
  const dealId = a!.view.deal!.id;
  c!.act({ type: "answer", dealId, agree: true });
  b!.act({ type: "answer", dealId, agree: false });
  a!.act({ type: "closeDeal", dealId, partner: 2 });
  expect(a!.view.you.hand).toEqual(take);
  expect(c!.view.you.hand).toEqual(give);
  expect(b!.view.handSizes).toEqual([1, 1, 1]);
});

test("whoever does not answer in time declines, and then the turn ends", () => {
  const [a, b] = start({ hands });
  a!.act({ type: "propose", give, take });
  jest.advanceTimersByTime(61_000);
  expect(room.game).toMatchObject({ deal: null, current: 1, phase: "roll" });
  expect(b!.view.you.hand).toEqual(take);
  expect(b!.seat.away).toBe(false);
});

test("an offer at the last moment leaves time to think", () => {
  const [a, b] = start({ hands });
  jest.advanceTimersByTime(55_000);
  a!.act({ type: "propose", give, take });
  expect(b!.timeLeftMs).toBe(20_000);
});

test("time running out does not spend anyone's goods", () => {
  const rich = goods({ teak: 9, brick: 9, rice: 9, buffalo: 9, iron: 9 });
  start({ hands: [rich, goods(), goods()] });
  jest.advanceTimersByTime(61_000);
  expect(room.game!.current).toBe(1);
  expect(room.game!.hands[0]).toEqual(rich);
});

test("a bot drops its goods while people are still choosing", () => {
  const many = goods({ teak: 10 });
  const people = start({ phase: "drop", hands: [many, goods(), goods(), many], toDrop: [5, 0, 0, 5] }, 1);
  jest.advanceTimersByTime(3000);
  expect(room.game!.toDrop).toEqual([5, 0, 0, 0]);
  people[0]!.act({ type: "drop", goods: goods({ teak: 5 }) });
  expect(room.game!.phase).toBe("boars");
});

test("a bot leaves time to see the dice before it goes on", () => {
  start({ phase: "roll", current: 3 }, 1);
  const last = () => room.game!.log.at(-1)?.type;
  jest.advanceTimersByTime(800);
  expect(last()).toBe("roll");
  jest.advanceTimersByTime(2000);
  expect(last()).toBe("roll");
  const { turn, phase } = room.game!;
  jest.advanceTimersByTime(1500);
  expect([room.game!.turn, room.game!.phase, last()]).not.toEqual([turn, phase, "roll"]);
});

test("the host chooses the shape of the island, and chance picks one that exists", () => {
  room = new Room("TESTS", GAMES.island, {}, PACE);
  room.addPerson("Juragan 0", { send: () => {} });
  for (let i = 0; i < 2; i++) room.addBot("easy");
  expect(room.settings).toEqual({ map: "crescent" });
  room.setSettings({ map: "random" });
  room.start();
  expect(room.settings).toEqual({ map: "random" });
  expect(MAP_IDS).toContain(room.game!.land.map);
});
