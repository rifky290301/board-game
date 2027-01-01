"use client";

import type {
  ActionOf,
  ClientMessage,
  ClosedReason,
  ErrorCode,
  GameId,
  RoomView,
  ServerMessage,
} from "@kj/game";
import { useSyncExternalStore } from "react";
import { sessions } from "./storage";

export interface ClientState {
  connection: "idle" | "connecting" | "open" | "reconnecting";
  room: RoomView | null;
  /** Local clock time at which the current turn runs out. */
  deadline: number | null;
  /** Why the last session ended, until a new one starts. */
  closed: { code: string; reason: ClosedReason } | null;
}

const INITIAL: ClientState = { connection: "idle", room: null, deadline: null, closed: null };
const PING_MS = 20_000;
/** No answer for this long means the connection is dead, even if the browser disagrees. */
const SILENCE_MS = 30_000;

function socketUrl(): string {
  const configured = process.env.NEXT_PUBLIC_WS_URL;
  if (configured) return configured;
  const { protocol, hostname, host } = window.location;
  const scheme = protocol === "https:" ? "wss" : "ws";
  // In production the reverse proxy serves both the site and /ws.
  return process.env.NODE_ENV === "development"
    ? `${scheme}://${hostname}:3001/ws`
    : `${scheme}://${host}/ws`;
}

/** Owns the WebSocket: connects, reconnects to the same seat, and mirrors the room. */
class GameClient {
  private state = INITIAL;
  private listeners = new Set<() => void>();
  private errorListeners = new Set<(code: ErrorCode) => void>();
  private actListeners = new Set<(action: ActionOf<GameId>) => void>();
  private socket: WebSocket | null = null;
  private queue: ClientMessage[] = [];
  private seat: { code: string; token: string } | null = null;
  private attempts = 0;
  private retry: ReturnType<typeof setTimeout> | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private lastHeard = 0;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  readonly getState = () => this.state;

  onError(listener: (code: ErrorCode) => void) {
    this.errorListeners.add(listener);
    return () => void this.errorListeners.delete(listener);
  }

  /** Called for everything that this player does in a game, before the server has answered. */
  onAct(listener: (action: ActionOf<GameId>) => void) {
    this.actListeners.add(listener);
    return () => void this.actListeners.delete(listener);
  }

  send(message: ClientMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
      return;
    }
    // Lobby clicks made while offline would be stale later; only entering waits.
    if (["createRoom", "playBots", "joinRoom"].includes(message.type)) this.queue = [message];
    this.connect();
  }

  act(action: ActionOf<GameId>) {
    const turn = this.state.room?.game?.turn;
    if (turn === undefined) return;
    const online = this.socket?.readyState === WebSocket.OPEN;
    this.send({ type: "action", turn, action });
    // Without a connection it is lost, so it should not seem to have worked.
    if (!online) return;
    for (const listener of this.actListeners) listener(action);
  }

  /** Returns to a seat remembered on this device. False when there is none. */
  resume(code: string): boolean {
    if (this.state.room?.code === code) return true;
    const token = sessions.get(code);
    if (!token) return false;
    this.seat = { code, token };
    if (this.socket?.readyState === WebSocket.OPEN) this.send({ type: "resume", code, token });
    else this.connect();
    return true;
  }

  leave() {
    if (this.seat) sessions.remove(this.seat.code);
    this.send({ type: "leave" });
    this.seat = null;
    this.set({ room: null, deadline: null, closed: null });
  }

  private set(patch: Partial<ClientState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }

  private connect() {
    if (this.socket || this.retry) return;
    this.set({ connection: this.state.room || this.attempts > 0 ? "reconnecting" : "connecting" });
    const socket = new WebSocket(socketUrl());
    this.socket = socket;

    socket.onopen = () => {
      this.attempts = 0;
      this.lastHeard = Date.now();
      this.set({ connection: "open" });
      if (this.seat && this.queue.length === 0) this.send({ type: "resume", ...this.seat });
      for (const message of this.queue.splice(0)) this.send(message);
      this.heartbeat = setInterval(() => {
        if (Date.now() - this.lastHeard > SILENCE_MS) this.dropped(socket);
        else this.send({ type: "ping" });
      }, PING_MS);
    };
    socket.onmessage = (event) => {
      this.lastHeard = Date.now();
      this.receive(JSON.parse(event.data as string) as ServerMessage);
    };
    socket.onclose = () => this.dropped(socket);
  }

  private dropped(socket: WebSocket) {
    if (this.socket !== socket) return;
    this.socket = null;
    socket.onclose = null;
    socket.close();
    if (this.heartbeat) clearInterval(this.heartbeat);
    if (!this.seat && this.queue.length === 0) {
      this.set({ connection: "idle" });
      return;
    }
    this.set({ connection: "reconnecting" });
    const delay = Math.min(500 * 2 ** this.attempts++, 8000);
    this.retry = setTimeout(() => {
      this.retry = null;
      this.connect();
    }, delay);
  }

  /** Browsers slow timers down in the background, so reconnect at once on return. */
  wake() {
    if (this.retry) {
      clearTimeout(this.retry);
      this.retry = null;
      this.connect();
    } else if (this.socket?.readyState === WebSocket.OPEN) {
      this.send({ type: "ping" });
    }
  }

  private receive(message: ServerMessage) {
    switch (message.type) {
      case "joined":
        this.seat = { code: message.code, token: message.token };
        sessions.set(message.code, message.token);
        this.set({ closed: null });
        break;
      case "room": {
        const { timeLeftMs } = message.room;
        this.set({
          room: message.room,
          deadline: timeLeftMs === null ? null : Date.now() + timeLeftMs,
          closed: null,
        });
        break;
      }
      case "closed": {
        const code = this.seat?.code;
        this.seat = null;
        if (!code) break; // We left ourselves.
        if (message.reason !== "replaced") sessions.remove(code);
        this.set({ room: null, deadline: null, closed: { code, reason: message.reason } });
        break;
      }
      case "error":
        for (const listener of this.errorListeners) listener(message.code);
        break;
      case "pong":
        break;
    }
  }
}

export const gameClient = new GameClient();

if (typeof window !== "undefined") {
  window.addEventListener("online", () => gameClient.wake());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") gameClient.wake();
  });
}

export function useGameClient(): ClientState {
  return useSyncExternalStore(gameClient.subscribe, gameClient.getState, () => INITIAL);
}
