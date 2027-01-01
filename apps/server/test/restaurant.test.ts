/** Phases in which everyone acts at once, tried with the rules of the restaurant game. */
import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { GAMES, secureRng, type Games, type ServerMessage } from "@kj/game";
import type { Action, Bundle, GameView, PlayerState } from "@kj/game/restaurant";
import { Room, type Seat } from "../src/room";

const PACE = { botDelayMs: 1000, graceMs: 15_000 };
let room: Room<Games["restaurant"]>;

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

/** A room in which everyone is about to choose a chef. */
function open(options: { people: number; bots?: number; turnSeconds?: number }) {
  room = new Room("TESTS", GAMES.restaurant, {}, PACE);
  const people = Array.from({ length: options.people }, (_, i): Person => {
    let last: { game: unknown; timeLeftMs: number | null };
    const send = (message: ServerMessage) => {
      if (message.type === "room") last = message.room;
    };
    const seat = room.addPerson(`Chef ${i}`, { send });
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
  for (let i = 0; i < (options.bots ?? 0); i++) room.addBot("medium");
  room.setTurnSeconds(options.turnSeconds ?? 60);
  room.start();
  return people;
}

/** A game on its first day. Nobody has a power or a card that could get in the way. */
function start(options: Parameters<typeof open>[0], ...changes: Partial<PlayerState>[]) {
  const people = open(options);
  for (const bot of room.game!.players.slice(people.length)) Object.assign(bot, { chef: "toll", choices: [] });
  for (const person of people) person.act(chefAnswer(person));
  room.game!.players.forEach((player, i) => {
    const plain = { chef: "blackMarket", cuisine: "papua", cards: [], pantry: [], money: 1000 };
    Object.assign(player, structuredClone({ ...plain, ...changes[i] }));
  });
  return people;
}

/** Takes the first of the two chefs. */
function chefAnswer({ view }: Person): Action {
  const { choice } = view.you;
  if (choice?.type !== "chef") throw new Error("There is no chef to choose");
  return { type: "choose", id: choice.id, answer: { type: "chef", chef: choice.options[0]! } };
}

const go = (place: "meat" | "supplier", want: number | null = null): Action => ({ type: "go", place, want });
const done: Action = { type: "done" };
const bundle = (changes: Partial<Bundle> = {}): Bundle => ({
  money: 0,
  garbage: 0,
  ingredients: [],
  recipes: [],
  upgrades: [],
  cards: [],
  ...changes,
});
const players = () => room.game!.players;
/** One person goes to the supplier while each bot has a market to itself, so shopping starts at once. */
function shopWithBots(bots: number): Person {
  const [a] = start({ people: 1, bots });
  const places = ["meat", "garden", "vegetables", "carbs"] as const;
  players().slice(1).forEach((player, i) => (player.plan = { place: places[i]!, want: null }));
  a!.act(go("supplier"));
  expect(room.game!.phase).toBe("shop");
  return a!;
}
const seconds = (n: number) => jest.advanceTimersByTime(n * 1000);

test("everyone chooses a chef at the same time, and has time to read about them", () => {
  const [a, b] = open({ people: 2, bots: 3, turnSeconds: 30 });
  expect(a!.view.phase).toBe("chefs");
  expect(a!.timeLeftMs).toBe(60_000);
  seconds(20);
  // The bots have chosen, which the others can see, but not whom.
  expect(a!.view.players.map(({ choosing }) => choosing)).toEqual([true, true, false, false, false]);
  expect(a!.view.players.every(({ chef }) => chef === null)).toBe(true);
  b!.act(chefAnswer(b!));
  expect(a!.view.phase).toBe("chefs");
  a!.act(chefAnswer(a!));
  expect(a!.view).toMatchObject({ phase: "plan", day: 1 });
  expect(new Set(a!.view.players.map(({ chef }) => chef)).size).toBe(5);
});

test("who does not choose a chef in time gets one", () => {
  const [a] = open({ people: 2 });
  seconds(70);
  expect(a!.view).toMatchObject({ phase: "plan", day: 1 });
  expect(a!.view.players.every(({ chef }) => chef !== null)).toBe(true);
});

test("everyone plans at the same time, and the first day leaves time to read", () => {
  const [a, b] = start({ people: 2, turnSeconds: 30 });
  expect(a!.timeLeftMs).toBe(60_000);
  b!.act(go("meat", 1));
  expect(a!.view.players[1]!).toMatchObject({ planned: true, today: { place: null } });
  expect(JSON.stringify(a!.view)).not.toContain('"want":1');
  a!.act(go("supplier"));
  expect(a!.view).toMatchObject({ phase: "shop" });
  expect(a!.view.players[1]!.today).toMatchObject({ place: "meat", want: 1 });
  expect(a!.timeLeftMs).toBe(30_000);
  // A click for a phase that is over comes too late.
  expect(() => room.act(a!.seat, 1, go("meat"))).toThrow("turnPassed");
});

test("a busy person does not keep the bots from moving", () => {
  const a = shopWithBots(4);
  const moved = () => players().filter(({ money, today }, i) => i > 0 && (money < 1000 || today.ready)).length;
  for (let i = 0; i < 12; i++) {
    seconds(0.5);
    a.act({ type: "offer", to: null, give: bundle({ money: 100 }), take: bundle() });
    a.act({ type: "withdraw", offerId: a.view.offers[0]!.id });
  }
  expect(moved()).toBe(4);
});

test("bots give people time to look around, and hurry when nobody is waiting", () => {
  const a = shopWithBots(3);
  const moves = () => room.game!.log.filter(({ type }) => type === "buy").length + players().filter(({ today }) => today.ready).length;
  seconds(2.9);
  expect(moves()).toBe(0);
  seconds(0.2);
  expect(moves()).toBe(1);
  a.act(done);
  seconds(20);
  expect(room.game!.day).toBe(2);
});

test("when time is up, shopping ends without spending anyone's money", () => {
  const [a, b] = start({ people: 2 });
  a!.act(go("meat", 0));
  b!.act(go("meat", 1));
  seconds(50);
  a!.act({ type: "buy", market: "meat", slot: 0 });
  seconds(11);
  // Nobody can cook, so the next day has begun.
  expect(room.game).toMatchObject({ phase: "plan", day: 2 });
  expect(players().map(({ money }) => money)).toEqual([1100, 1300]);
  expect(players().map(({ pantry }) => pantry.length)).toEqual([1, 0]);
  // Only one of them was asleep.
  expect([a!, b!].map(({ seat }) => seat.missedTurns)).toEqual([0, 1]);

  a!.act(go("meat"));
  seconds(61);
  // Whoever does not choose a place ends up at the supplier.
  expect(players()[1]!.today.place).toBe("supplier");
  expect(b!.seat.away).toBe(true);
  expect(a!.seat.away).toBe(false);
});

test("every bid leaves time for an answer, and silence means giving up", () => {
  const [a, b, c] = start({ people: 3 });
  for (const person of [a!, b!, c!]) person.act(go("meat", 2));
  const item = room.game!.markets.meat.display[2]!;
  expect(a!.view.phase).toBe("auction");
  expect(a!.timeLeftMs).toBe(20_000);
  a!.act({ type: "bid", money: 200, garbage: 0 });
  // There was still more time than a bid needs.
  expect(a!.timeLeftMs).toBe(20_000);
  seconds(18);
  b!.act({ type: "bid", money: 300, garbage: 0 });
  expect(a!.timeLeftMs).toBe(10_000);
  seconds(9);
  expect(() => c!.act({ type: "bid", money: 300, garbage: 0 })).toThrow("bidTooLow");
  expect(a!.timeLeftMs).toBe(10_000);
  seconds(2);
  expect(room.game!.phase).toBe("shop");
  expect(players().map(({ money, pantry }) => [money, pantry])).toEqual([
    [1000, []],
    [700, [item]],
    [1000, []],
  ]);
});

test("people bid against bots", () => {
  const recipes = { basic: "dendeng-balado", gourmet: "rendang" };
  const [a] = start({ people: 1, bots: 1 }, {}, { pantry: ["chilli", "onion"], recipes });
  const { meat } = room.game!.markets;
  meat.display[0] = "beef";
  // With beef the bot can cook, so that is what it wants as well.
  players()[1]!.plan = { place: "meat", want: 0 };
  a!.act(go("meat", 0));
  expect(a!.view.phase).toBe("auction");
  seconds(2);
  expect(a!.view.auctions[0]!.high).toEqual({ player: 1, money: 200, garbage: 0 });
  a!.act({ type: "bid", money: 1000, garbage: 0 });
  seconds(2);
  expect(a!.view.phase).toBe("shop");
  expect(players()[0]).toMatchObject({ money: 0, pantry: ["beef"] });
});

test("barter goes through the room, and only the two chefs see a private offer", () => {
  const [a, b, c] = start({ people: 3 }, { pantry: ["beef"] }, { pantry: ["egg"] });
  for (const person of [a!, b!, c!]) person.act(go("supplier"));
  b!.act(done);
  a!.act({
    type: "offer",
    to: 1,
    give: bundle({ ingredients: ["beef"] }),
    take: bundle({ ingredients: ["egg"], money: 100 }),
  });
  expect([a!, b!, c!].map(({ view }) => view.offers.length)).toEqual([1, 1, 0]);
  const { id } = b!.view.offers[0]!;
  expect(() => c!.act({ type: "accept", offerId: id })).toThrow("offerGone");

  // The day waits for the answer, although everyone else is done.
  a!.act(done);
  c!.act(done);
  expect(room.game!.phase).toBe("shop");
  b!.act({ type: "accept", offerId: id });
  expect(players().map(({ pantry, money }) => [pantry, money])).toEqual([
    [["egg"], 1400],
    [["beef"], 1200],
    [[], 1300],
  ]);
  expect(room.game!.day).toBe(2);
});

test("bots turn offers down, also when they were done", () => {
  const a = shopWithBots(1);
  players()[1]!.today.ready = true;
  a.act({ type: "offer", to: 1, give: bundle({ money: 500 }), take: bundle() });
  expect(a.view.offers).toHaveLength(1);
  seconds(3.1);
  expect(a.view.offers).toHaveLength(0);
  expect(room.game!.phase).toBe("shop");
});

test("a decision that nobody saw coming gets time, but cannot be used to stall", () => {
  const [a, b] = start({ people: 2 }, { cards: ["robbery"] }, { cards: ["block"] });
  a!.act(go("supplier"));
  b!.act(go("supplier"));
  seconds(58);
  a!.act({ type: "playCard", play: { card: "robbery", target: 1 } });
  expect(b!.view.you.choice).toMatchObject({ type: "block", by: 0 });
  expect(a!.view.players[1]!.choosing).toBe(true);
  expect(a!.timeLeftMs).toBe(15_000);
  seconds(10);
  // Whatever else happens meanwhile does not add any time.
  a!.act({ type: "offer", to: null, give: bundle({ money: 100 }), take: bundle() });
  expect(a!.timeLeftMs).toBe(5_000);
  const { id } = b!.view.you.choice!;
  b!.act({ type: "choose", id, answer: { type: "block", play: true } });
  expect(() => b!.act({ type: "choose", id, answer: { type: "block", play: true } })).toThrow("invalidChoice");
  expect(players()[1]).toMatchObject({ money: 1000, cards: [] });
});

test("without a timer everything waits for the people", () => {
  const [a, b] = start({ people: 2, bots: 2, turnSeconds: 0 });
  expect(a!.timeLeftMs).toBeNull();
  a!.act(go("supplier"));
  seconds(3600);
  expect(room.game).toMatchObject({ phase: "plan", day: 1 });
  b!.act(go("supplier"));
  seconds(3600);
  expect(room.game).toMatchObject({ phase: "shop", day: 1 });
});

test("a whole game with people who never do anything", () => {
  start({ people: 2, bots: 4, turnSeconds: 30 });
  for (let i = 0; i < 3600 && room.game!.phase !== "finished"; i++) seconds(1);
  expect(room.game!.phase).toBe("finished");
  expect(room.game!.results).toHaveLength(6);
  // They were given two chances, and then bots took over.
  expect(room.seats.slice(0, 2).every((seat) => seat.away)).toBe(true);
});

test("a whole game in which everyone acts on what they are shown", () => {
  const people = start({ people: 4, bots: 2 });
  for (let i = 0; i < 20_000 && room.game!.phase !== "finished"; i++) {
    const person = people[Math.floor(Math.random() * people.length)]!;
    const index = people.indexOf(person);
    if (GAMES.restaurant.mustAct(room.game!, index)) {
      person.act(GAMES.restaurant.chooseBotAction(person.view, "hard", secureRng));
    }
    seconds(0.2);
  }
  expect(room.game!.phase).toBe("finished");
  expect(people.every(({ seat }) => !seat.away)).toBe(true);
});
