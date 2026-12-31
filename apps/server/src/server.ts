import { clientMessage, RuleError, type ClientMessage, type ServerMessage } from "@kj/game";
import type { ServerWebSocket } from "bun";
import { RateLimiter } from "./rate-limit";
import { RoomRegistry } from "./registry";
import { RoomError, type Connection, type Pace, type Room, type Seat } from "./room";

interface Session {
  ip: string;
  connection: Connection | null;
  room: Room | null;
  seat: Seat | null;
}

export interface ServerOptions {
  port: number;
  allowedOrigins: string[];
  trustProxy: boolean;
  maxRooms: number;
  pace?: Pace;
}

export function startServer(options: ServerOptions) {
  const rooms = new RoomRegistry(options.maxRooms, options.pace);
  const messageLimit = new RateLimiter<object>({ burst: 30, perSecond: 10 });
  const roomLimit = new RateLimiter<string>({ burst: 15, perSecond: 0.25 });

  const server = Bun.serve<Session>({
    port: options.port,
    fetch(request, server) {
      const { pathname } = new URL(request.url);
      if (pathname === "/health") return Response.json({ ok: true, rooms: rooms.size });
      if (pathname !== "/ws") return new Response("Not found", { status: 404 });

      const origin = request.headers.get("origin");
      const { allowedOrigins } = options;
      if (allowedOrigins.length > 0 && (!origin || !allowedOrigins.includes(origin))) {
        return new Response("Forbidden", { status: 403 });
      }
      const forwarded = options.trustProxy
        ? request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()
        : undefined;
      const ip = forwarded || server.requestIP(request)?.address || "unknown";
      const data: Session = { ip, connection: null, room: null, seat: null };
      if (server.upgrade(request, { data })) return;
      return new Response("Expected a WebSocket", { status: 426 });
    },
    websocket: {
      maxPayloadLength: 4096,
      idleTimeout: 60,
      open(socket) {
        socket.data.connection = { send: (message) => send(socket, message) };
      },
      message(socket, raw) {
        if (!messageLimit.take(socket.data)) {
          return send(socket, { type: "error", code: "rateLimited" });
        }
        const message = parse(raw);
        if (!message) return send(socket, { type: "error", code: "badMessage" });
        try {
          handle(socket.data, message);
        } catch (error) {
          if (error instanceof RoomError || error instanceof RuleError) {
            return send(socket, { type: "error", code: error.code });
          }
          throw error;
        }
      },
      close({ data }) {
        messageLimit.forget(data);
        const { room, seat, connection } = data;
        if (room && seat && connection) room.disconnect(seat, connection);
      },
    },
  });

  function handle(session: Session, message: ClientMessage) {
    const connection = session.connection!;

    const sit = (room: Room, name: string) => {
      const seat = room.addPerson(name, connection);
      session.room = room;
      session.seat = seat;
      connection.send({ type: "joined", code: room.code, token: seat.token! });
    };

    switch (message.type) {
      case "ping":
        return connection.send({ type: "pong" });
      case "createRoom":
      case "playBots": {
        standUp(session);
        if (!roomLimit.take(session.ip)) throw new RoomError("rateLimited");
        const room = rooms.create();
        sit(room, message.name);
        room.setMap(message.mapId);
        if (message.type === "playBots") {
          for (const level of message.bots) room.addBot(level);
          // Alone against bots there is nobody to keep waiting.
          room.setTurnSeconds(0);
          room.setTunnels(message.tunnels);
          room.setStations(message.stations);
          room.start();
        }
        return;
      }
      case "joinRoom": {
        const room = rooms.get(message.code);
        if (session.room === room) return;
        standUp(session);
        return sit(room, message.name);
      }
      case "resume": {
        try {
          const room = rooms.get(message.code);
          if (session.room && session.room !== room) session.room.disconnect(session.seat!, connection);
          session.seat = room.resume(message.token, connection);
          session.room = room;
        } catch (error) {
          if (!(error instanceof RoomError)) throw error;
          connection.send({ type: "closed", reason: "sessionExpired" });
        }
        return;
      }
    }

    const { room, seat } = session;
    // The seat may have been removed, or taken over by another tab.
    if (!room || !seat || seat.connection !== connection) return;

    switch (message.type) {
      case "leave":
        return standUp(session);
      case "takeOver":
        return room.takeOver(seat);
      case "action":
        return room.act(seat, message.turn, message.action);
    }

    if (room.host !== seat) throw new RoomError("notHost");
    switch (message.type) {
      case "addBot":
        return room.addBot(message.level);
      case "removeSeat":
        return room.removeSeat(message.seatId);
      case "setMap":
        return room.setMap(message.mapId);
      case "setTurnSeconds":
        return room.setTurnSeconds(message.seconds);
      case "setTunnels":
        return room.setTunnels(message.enabled);
      case "setStations":
        return room.setStations(message.enabled);
      case "start":
        return room.start();
      case "backToLobby":
        return room.backToLobby();
    }
  }

  function standUp(session: Session) {
    const { room, seat, connection } = session;
    session.room = null;
    session.seat = null;
    if (!room || !seat || seat.connection !== connection) return;
    room.leave(seat);
    rooms.removeIfAbandoned(room);
  }

  const sweeper = setInterval(() => {
    rooms.sweep();
    roomLimit.prune();
  }, 60_000);

  return {
    port: server.port!,
    rooms,
    async stop() {
      clearInterval(sweeper);
      await server.stop(true);
    },
  };
}

function send(socket: ServerWebSocket<Session>, message: ServerMessage) {
  socket.send(JSON.stringify(message));
}

function parse(raw: string | Buffer): ClientMessage | null {
  try {
    return clientMessage.parse(JSON.parse(raw.toString()));
  } catch {
    return null;
  }
}
