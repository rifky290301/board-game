import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  type ClientMessage,
  type ErrorCode,
  type RoomView,
  type ServerMessage,
} from "@kj/game";
import { chooseBotAction } from "@kj/game/train";
import { startServer, type ServerOptions } from "../src/server";

const rng = Math.random;
let server: ReturnType<typeof startServer>;
let clients: Client[] = [];

function launch(options: Partial<ServerOptions> = {}) {
  server = startServer({
    port: 0,
    allowedOrigins: [],
    trustProxy: false,
    maxRooms: 10,
    pace: { botDelayMs: 0, graceMs: 30 },
    ...options,
  });
}

class Client {
  /** These tests play the train game. */
  room: RoomView<"train"> | null = null;
  code = "";
  token = "";
  received: ServerMessage[] = [];
  onRoom: ((room: RoomView<"train">) => void) | null = null;
  private socket: WebSocket;
  private waiters: (() => void)[] = [];

  private constructor() {
    this.socket = new WebSocket(`ws://localhost:${server.port}/ws`);
    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data as string) as ServerMessage;
      this.received.push(message);
      if (message.type === "joined") Object.assign(this, { code: message.code, token: message.token });
      if (message.type === "room") {
        this.room = message.room as RoomView<"train">;
        this.onRoom?.(this.room);
      }
      for (const wake of this.waiters.splice(0)) wake();
    };
  }

  static async open(): Promise<Client> {
    const client = new Client();
    clients.push(client);
    await new Promise((resolve, reject) => {
      client.socket.onopen = resolve;
      client.socket.onerror = reject;
    });
    return client;
  }

  send(message: ClientMessage) {
    this.socket.send(JSON.stringify(message));
  }

  async until(condition: (client: Client) => boolean, timeoutMs = 3000) {
    const end = Date.now() + timeoutMs;
    while (!condition(this)) {
      if (Date.now() > end) throw new Error("Timed out waiting for the server");
      await Promise.race([new Promise<void>((r) => this.waiters.push(r)), Bun.sleep(50)]);
    }
  }

  async error(code: ErrorCode) {
    await this.until((c) => c.received.some((m) => m.type === "error" && m.code === code));
  }

  async closed(reason: string) {
    await this.until((c) => c.received.some((m) => m.type === "closed" && m.reason === reason));
  }

  get seat() {
    return this.room!.seats.find((s) => s.id === this.room!.youId)!;
  }

  drop() {
    this.socket.close();
  }
}

async function lobbyOfTwo() {
  const host = await Client.open();
  host.send({ type: "createRoom", name: "Ani", gameId: "train", settings: {} });
  await host.until((c) => c.code !== "");
  const guest = await Client.open();
  guest.send({ type: "joinRoom", code: host.code, name: "Budi" });
  await guest.until((c) => c.token !== "");
  await host.until((c) => c.room?.seats.length === 2);
  return { host, guest };
}

beforeEach(() => {
  clients = [];
});
afterEach(async () => {
  for (const client of clients) client.drop();
  await server.stop();
});

describe("lobby", () => {
  test("people join with a code, and only the host is in charge", async () => {
    launch();
    const { host, guest } = await lobbyOfTwo();
    expect(host.code).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
    guest.send({ type: "start" });
    await guest.error("notHost");
    host.send({ type: "addBot", level: "hard" });
    host.send({ type: "setTurnSeconds", seconds: 90 });
    expect(host.room).toMatchObject({ gameId: "train", settings: { tunnels: false } });
    guest.send({ type: "setSettings", settings: { tunnels: true } });
    host.send({ type: "setSettings", settings: { tunnels: true } });
    host.send({ type: "setSettings", settings: { stations: true } });
    await guest.until(
      ({ room }) => room?.turnSeconds === 90 && room.settings.tunnels && room.settings.stations,
    );
    await guest.until((c) => c.received.filter((m) => m.type === "error").length === 2);
    await guest.until((c) => c.room?.seats.length === 3);
    expect(new Set(guest.room!.seats.map((s) => s.color)).size).toBe(3);
    host.send({ type: "removeSeat", seatId: guest.room!.youId });
    await guest.closed("removed");
  });

  test("rejects unknown codes, full rooms, late guests and broken messages", async () => {
    launch();
    const { host } = await lobbyOfTwo();
    const late = await Client.open();
    late.send({ type: "joinRoom", code: "ZZZZZ", name: "Citra" });
    await late.error("roomNotFound");
    for (let i = 0; i < 3; i++) host.send({ type: "addBot", level: "easy" });
    await host.until((c) => c.room?.seats.length === 5);
    late.send({ type: "joinRoom", code: host.code, name: "Citra" });
    await late.error("roomFull");
    host.send({ type: "start" });
    await host.until((c) => c.room?.game != null);
    late.send({ type: "joinRoom", code: host.code, name: "Citra" });
    await late.error("gameAlreadyStarted");
    late.send({ type: "nonsense" } as never);
    await late.error("badMessage");
  });

  test("a new room needs a known game with valid settings and enough seats", async () => {
    launch();
    const { host } = await lobbyOfTwo();
    const room = { type: "createRoom", name: "Ani", gameId: "train", settings: {} };
    const wrong = [
      { ...room, gameId: "chess" },
      { ...room, gameId: "toString" },
      { ...room, settings: { mapId: "atlantis" } },
      { ...room, type: "playBots", bots: Array(5).fill("easy") },
    ];
    for (const message of wrong) host.send(message as never);
    await host.until(
      (c) => c.received.filter((m) => m.type === "error" && m.code === "badMessage").length === 4,
    );
    // The mistake does not cost the host their seat.
    expect(server.rooms.size).toBe(1);
    expect(host.seat.connected).toBe(true);
  });

  test("names are cleaned and duplicates get a number", async () => {
    launch();
    const { host } = await lobbyOfTwo();
    const twin = await Client.open();
    twin.send({ type: "joinRoom", code: host.code.toLowerCase(), name: "  Ani \n " });
    await twin.until((c) => c.room !== null);
    expect(twin.seat.name).toBe("Ani 2");
  });

  test("the host role moves on when the host leaves", async () => {
    launch();
    const { host, guest } = await lobbyOfTwo();
    host.send({ type: "leave" });
    await guest.until((c) => c.room?.seats.length === 1);
    expect(guest.room!.hostId).toBe(guest.room!.youId);
    guest.send({ type: "leave" });
    await guest.closed("left");
    expect(server.rooms.size).toBe(0);
  });
});

describe("connections", () => {
  test("only allowed websites may connect", async () => {
    launch({ allowedOrigins: ["https://main.example"] });
    const connect = (origin: string) =>
      fetch(`http://localhost:${server.port}/ws`, { headers: { origin } });
    expect((await connect("https://evil.example")).status).toBe(403);
    expect((await connect("https://main.example")).status).toBe(426);
  });

  test("a bot stands in for a dropped player, who can return to the same seat", async () => {
    launch();
    const { host, guest } = await lobbyOfTwo();
    host.send({ type: "start" });
    await guest.until((c) => c.room?.game != null);
    const before = guest.room!.game!.you;
    guest.drop();
    await host.until((c) => c.room!.seats[1]!.autoplay);
    // The stand-in picks tickets, so the game is not stuck on the missing player.
    await host.until((c) => c.room!.game!.players[1]!.ticketCount >= 2);

    const back = await Client.open();
    back.send({ type: "resume", code: guest.code, token: guest.token });
    await back.until((c) => c.room !== null);
    expect(back.seat).toMatchObject({ name: "Budi", connected: true, autoplay: false });
    expect(back.room!.game!.you.hand).toEqual(before.hand);
  });

  test("a second tab replaces the first, and a wrong token is refused", async () => {
    launch();
    const { host } = await lobbyOfTwo();
    const tab = await Client.open();
    tab.send({ type: "resume", code: host.code, token: host.token });
    await host.closed("replaced");
    await tab.until((c) => c.room !== null);
    host.drop();
    await Bun.sleep(60);
    expect(tab.seat.connected).toBe(true);

    const stranger = await Client.open();
    stranger.send({ type: "resume", code: host.code, token: "guess" });
    await stranger.closed("sessionExpired");
  });

  test("floods are cut off", async () => {
    launch();
    const client = await Client.open();
    for (let i = 0; i < 60; i++) client.send({ type: "ping" });
    await client.error("rateLimited");
  });
});

describe("playing", () => {
  test("clients never receive another player's cards, tickets or token", async () => {
    launch();
    const { host, guest } = await lobbyOfTwo();
    host.send({ type: "start" });
    await host.until((c) => c.room?.game != null);
    await guest.until((c) => c.room?.game != null);
    const seenByGuest = JSON.stringify(guest.received);
    expect(seenByGuest).not.toContain(host.token);
    for (const id of host.room!.game!.you.offer!.ticketIds) expect(seenByGuest).not.toContain(id);
    expect(guest.room!.game!.players[0]).toEqual({
      trains: 45,
      handCount: 4,
      ticketCount: 0,
      routePoints: 0,
      stationsLeft: 0,
      choosingTickets: true,
    });
  });

  test("a stale click after the turn has passed is refused", async () => {
    launch();
    const client = await Client.open();
    client.send({
      type: "playBots",
      name: "Ani",
      bots: ["easy"],
      gameId: "train",
      settings: { mapId: "jabar" },
    });
    await client.until((c) => c.room?.game != null);
    expect(client.room!.game!.mapId).toBe("jabar");
    client.send({
      type: "action",
      turn: 1,
      action: { type: "keepTickets", ticketIds: client.room!.game!.you.offer!.ticketIds },
    });
    await client.until((c) => c.room!.game!.phase === "playing" && c.room!.game!.current === 0);
    client.send({ type: "action", turn: -1, action: { type: "drawDeck" } });
    await client.error("turnPassed");
  });

  test("two people and two bots finish a whole game and return to the lobby", async () => {
    launch({ pace: { botDelayMs: 0, graceMs: 1000 } });
    const { host, guest } = await lobbyOfTwo();
    host.send({ type: "addBot", level: "hard" });
    host.send({ type: "addBot", level: "easy" });
    host.send({ type: "setTurnSeconds", seconds: 0 });
    host.send({ type: "setSettings", settings: { tunnels: true, stations: true } });
    let pending: Timer[] = [];
    for (const client of [host, guest]) {
      let answered = "";
      client.onRoom = ({ game }) => {
        if (!game || game.phase === "finished") return;
        const { index, offer } = game.you;
        const mine = game.phase === "setup" ? offer !== null : game.current === index;
        const key = JSON.stringify([game.turn, game.phase, game.drewCard, offer, game.attempt]);
        if (!mine || key === answered) return;
        answered = key;
        const action = chooseBotAction(game, "medium", rng);
        // Stay below the rate limit, as a person would.
        pending.push(setTimeout(() => client.send({ type: "action", turn: game.turn, action }), 60));
      };
    }
    host.send({ type: "start" });
    await host.until((c) => c.room?.game?.phase === "finished", 25_000);
    pending = [];
    expect(host.room!.game!.results).toHaveLength(4);
    expect(host.received.filter((m) => m.type === "error")).toEqual([]);
    host.send({ type: "backToLobby" });
    await guest.until((c) => c.room?.game === null);
    expect(guest.room!.seats).toHaveLength(4);
  }, 30_000);
});
