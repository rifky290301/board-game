import { expect, jest, spyOn, test } from "bun:test";
import { GAMES, type GameModule, type RoomView, type ServerMessage } from "@kj/game";
import { emptyHand } from "@kj/game/train";
import { Room } from "../src/room";

const PACE = { botDelayMs: 1000, graceMs: 15_000 };

function person() {
  const inbox: ServerMessage[] = [];
  return {
    send: (message: ServerMessage) => void inbox.push(message),
    get room(): RoomView<"train"> {
      return inbox.filter((m) => m.type === "room").at(-1)!.room as RoomView<"train">;
    },
  };
}

/** A started train game between two people, with fake time. */
function game(turnSeconds: number, tunnels = false) {
  jest.useFakeTimers();
  const room = new Room("TESTS", GAMES.train, { tunnels }, PACE);
  const [a, b] = [person(), person()];
  const seats = [room.addPerson("Ani", a), room.addPerson("Budi", b)];
  room.setTurnSeconds(turnSeconds);
  room.start();
  return { room, a, b, seats };
}

function chooseTickets({ room, seats }: ReturnType<typeof game>) {
  seats.forEach((seat, i) =>
    room.act(seat, 1, { type: "keepTickets", ticketIds: room.game!.players[i]!.offer!.ticketIds }),
  );
}

test("the timer plays the turn of someone who does nothing, then a bot takes over", () => {
  const table = game(30);
  const { room, a, seats } = table;
  expect(a.room.timeLeftMs).toBe(60_000); // reading tickets takes longer
  chooseTickets(table);
  expect(a.room.timeLeftMs).toBe(30_000);
  const slow = seats[room.game!.current]!;

  jest.advanceTimersByTime(29_000);
  expect(room.game!.turn).toBe(1);
  jest.advanceTimersByTime(1500);
  expect(room.game!.turn).toBe(2);
  expect(slow.away).toBe(false);

  jest.advanceTimersByTime(60_000);
  expect(slow.away).toBe(true);
  room.takeOver(slow);
  expect(slow).toMatchObject({ away: false, missedTurns: 0 });
  room.dispose();
  jest.useRealTimers();
});

test("a tunnel leaves time to decide, and a bot decides when it runs out", () => {
  const table = game(30, true);
  const { room, a, seats } = table;
  expect(a.room).toMatchObject({ settings: { tunnels: true }, game: { tunnels: true } });
  chooseTickets(table);
  const state = room.game!;
  const player = state.current;
  state.players[player]!.hand = { ...emptyHand(), black: 4 };
  state.deck.push("red", "red", "black");
  jest.advanceTimersByTime(28_000);
  room.act(seats[player]!, 1, {
    type: "claimRoute",
    routeId: "kotatua-monas-1",
    payment: { color: "black", locos: 0 },
  });
  expect(a.room.game!.attempt).toMatchObject({ extra: 1 });
  expect(a.room.timeLeftMs).toBe(15_000);
  jest.advanceTimersByTime(14_000);
  expect(room.game!.turn).toBe(1);
  jest.advanceTimersByTime(1500);
  expect(room.game!).toMatchObject({ turn: 2, attempt: null });
  expect(room.game!.owners["kotatua-monas-1"]).toBe(player);
  expect(() => room.setSettings({ tunnels: false })).toThrow("gameAlreadyStarted");
  room.dispose();
  jest.useRealTimers();
});

test("the host picks the map, which stays the same during a game", () => {
  const room = new Room("TESTS", GAMES.train, { stations: true }, PACE);
  const a = person();
  room.addPerson("Ani", a);
  room.addBot("easy");
  expect(a.room.settings.mapId).toBe("jakarta");
  room.setSettings({ mapId: "jabar" });
  // The other settings stay as they were.
  expect(a.room.settings).toEqual({ mapId: "jabar", tunnels: false, stations: true });
  expect(() => room.setSettings({ mapId: "atlantis" })).toThrow("badMessage");
  room.start();
  expect(a.room.game!.mapId).toBe("jabar");
  expect(() => room.setSettings({ mapId: "jakarta" })).toThrow("gameAlreadyStarted");
  room.dispose();
});

test("without a timer the game waits, and it pauses while nobody is connected", () => {
  const table = game(0);
  const { room, a, b, seats } = table;
  chooseTickets(table);
  expect(a.room.timeLeftMs).toBeNull();
  jest.advanceTimersByTime(3_600_000);
  expect(room.game!.turn).toBe(1);

  room.disconnect(seats[0]!, a);
  room.disconnect(seats[1]!, b);
  jest.advanceTimersByTime(3_600_000);
  expect(room.game!.turn).toBe(1);
  expect(room.emptySince).not.toBeNull();

  const again = person();
  room.resume(seats[0]!.token!, again);
  expect(room.emptySince).toBeNull();
  // Only the seat that is still empty is played by a bot.
  jest.advanceTimersByTime(20_000);
  expect(room.game!.current).toBe(0);
  room.dispose();
  jest.useRealTimers();
});

test("leaving during a game hands the seat to a bot for good", () => {
  const table = game(30);
  const { room, b, seats } = table;
  const { token } = seats[0]!;
  room.leave(seats[0]!);
  expect(b.room.seats[0]!.autoplay).toBe(true);
  expect(b.room.hostId).toBe(seats[1]!.id);
  expect(() => room.resume(token!, person())).toThrow("roomNotFound");
  expect(room.abandoned).toBe(false);
  room.leave(seats[1]!);
  expect(room.abandoned).toBe(true);
  room.dispose();
  jest.useRealTimers();
});

/** Not a real game: whoever is asked says a number, for five fixed seconds per round. */
interface CountTypes {
  settings: { rounds: number };
  state: { phase: string; turn: number; said: number[]; rounds: number };
  action: number;
  view: { phase: string; turn: number; said: number[] };
}
const isNumber = {
  safeParse: (data: unknown) =>
    typeof data === "number" ? { success: true as const, data } : { success: false as const },
};
const countGame: GameModule<CountTypes> = {
  id: "count",
  minPlayers: 3,
  maxPlayers: 7,
  settings: { safeParse: (data) => ({ success: true, data: { rounds: 2, ...(data as object) } }) },
  action: isNumber,
  create: ({ rounds }, players) => ({ phase: "on", turn: 1, said: Array(players).fill(0), rounds }),
  apply(state, player, action) {
    const said = state.said.with(player, action);
    if (said.includes(0)) return { ...state, said };
    const phase = state.turn === state.rounds ? "finished" : "on";
    return { ...state, phase, turn: state.turn + 1, said: said.fill(0) };
  },
  viewFor: ({ phase, turn, said }) => ({ phase, turn, said }),
  mustAct: ({ phase, said }, player) => phase !== "finished" && said[player] === 0,
  chooseBotAction: () => {
    throw new Error("This bot is broken");
  },
  fallbackActions: () => [1],
  clockSeconds: () => 5,
  decisionSeconds: () => 0,
  botPace: () => 1,
};

test("a room runs any game: its own seats, clock, settings and end", () => {
  const complain = spyOn(console, "error").mockImplementation(() => {});
  jest.useFakeTimers();
  const room = new Room("TESTS", countGame, { rounds: 3 }, PACE);
  const a = person();
  const seat = room.addPerson("Ani", a);
  room.addBot("easy");
  expect(() => room.start()).toThrow("notEnoughPlayers");
  for (let i = 0; i < 5; i++) room.addBot("easy");
  expect(() => room.addBot("easy")).toThrow("roomFull");
  expect(new Set(room.seats.map((s) => s.color)).size).toBe(7);
  expect(a.room as unknown).toMatchObject({ gameId: "count", settings: { rounds: 3 } });

  room.start();
  // The game decides how long a round takes, whatever the room creator chose.
  expect(room.turnSeconds).toBe(60);
  expect(a.room.timeLeftMs).toBe(5000);
  expect(() => room.act(seat, 1, "one")).toThrow("badMessage");
  room.act(seat, 1, 1);
  expect(() => room.act(seat, 0, 1)).toThrow("turnPassed");
  // All six bots move in the same two seconds instead of one after the other.
  jest.advanceTimersByTime(2 * PACE.botDelayMs);
  expect(room.game).toMatchObject({ phase: "on", turn: 2 });
  // The bots fail on purpose, and the room carries on without them.
  expect(complain).toHaveBeenCalledTimes(6);

  jest.advanceTimersByTime(60_000);
  expect(room.game).toMatchObject({ phase: "finished", turn: 4 });
  room.dispose();
  jest.useRealTimers();
  complain.mockRestore();
});
