import { expect, jest, test } from "bun:test";
import { emptyHand, type RoomView, type ServerMessage } from "@kj/game";
import { Room } from "../src/room";

function person() {
  const inbox: ServerMessage[] = [];
  return {
    send: (message: ServerMessage) => void inbox.push(message),
    get room(): RoomView {
      return inbox.filter((m) => m.type === "room").at(-1)!.room;
    },
  };
}

/** A started game between two people, with fake time. */
function game(turnSeconds: number, tunnels = false) {
  jest.useFakeTimers();
  const room = new Room("TESTS", { botDelayMs: 1000, graceMs: 15_000 });
  const [a, b] = [person(), person()];
  const seats = [room.addPerson("Ani", a), room.addPerson("Budi", b)];
  room.setTurnSeconds(turnSeconds);
  room.setTunnels(tunnels);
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
  expect(a.room).toMatchObject({ tunnels: true, game: { tunnels: true } });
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
  expect(() => room.setTunnels(false)).toThrow("gameAlreadyStarted");
  room.dispose();
  jest.useRealTimers();
});

test("the host picks the map, which stays the same during a game", () => {
  const room = new Room("TESTS", { botDelayMs: 1000, graceMs: 15_000 });
  const a = person();
  room.addPerson("Ani", a);
  room.addBot("easy");
  expect(a.room.mapId).toBe("jakarta");
  room.setMap("jabar");
  expect(a.room.mapId).toBe("jabar");
  room.start();
  expect(a.room.game!.mapId).toBe("jabar");
  expect(() => room.setMap("jakarta")).toThrow("gameAlreadyStarted");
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
