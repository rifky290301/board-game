import { z } from "zod";
import { BOT_LEVELS, type BotLevel } from "./bot";
import type { RuleErrorCode } from "./engine/game";
import { DEFAULT_MAP_ID, MAP_IDS, type MapId } from "./maps";
import { COLORS, type GameView } from "./types";

export const NAME_MAX_LENGTH = 16;
export const ROOM_CODE_LENGTH = 5;
/** No I, L, O, 0 or 1: codes are read aloud and typed by hand. */
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Seconds per turn; 0 switches the timer off. */
export const TURN_SECONDS = [30, 60, 90, 120, 0] as const;
export const DEFAULT_TURN_SECONDS = 60;

const id = z.string().max(64);
const name = z
  .string()
  .transform((value) => value.replace(/[\p{C}\s]+/gu, " ").trim())
  .pipe(z.string().min(1).max(NAME_MAX_LENGTH));
const roomCode = z.string().length(ROOM_CODE_LENGTH).toUpperCase();
const botLevel = z.enum(BOT_LEVELS);
const mapId = z.enum(MAP_IDS);

const payment = z.object({
  color: z.enum(COLORS).nullable(),
  locos: z.number().int().min(0).max(6),
});

const action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("drawMarket"), index: z.number().int().min(0).max(4) }),
  z.object({ type: z.literal("drawDeck") }),
  z.object({ type: z.literal("claimRoute"), routeId: id, payment }),
  z.object({ type: z.literal("payTunnel"), payment }),
  z.object({ type: z.literal("leaveTunnel") }),
  z.object({ type: z.literal("buildStation"), cityId: id, payment }),
  z.object({ type: z.literal("drawTickets") }),
  z.object({ type: z.literal("keepTickets"), ticketIds: z.array(id).max(3) }),
  z.object({ type: z.literal("pass") }),
]);

export const clientMessage = z.discriminatedUnion("type", [
  z.object({ type: z.literal("createRoom"), name, mapId: mapId.default(DEFAULT_MAP_ID) }),
  /** A private game against bots that starts at once. */
  z.object({
    type: z.literal("playBots"),
    name,
    bots: z.array(botLevel).min(1).max(4),
    mapId: mapId.default(DEFAULT_MAP_ID),
    tunnels: z.boolean().default(false),
    stations: z.boolean().default(false),
  }),
  z.object({ type: z.literal("joinRoom"), code: roomCode, name }),
  z.object({ type: z.literal("resume"), code: roomCode, token: id }),
  z.object({ type: z.literal("leave") }),
  z.object({ type: z.literal("addBot"), level: botLevel }),
  z.object({ type: z.literal("removeSeat"), seatId: id }),
  z.object({ type: z.literal("setMap"), mapId }),
  z.object({
    type: z.literal("setTurnSeconds"),
    seconds: z.union(TURN_SECONDS.map((s) => z.literal(s))),
  }),
  z.object({ type: z.literal("setTunnels"), enabled: z.boolean() }),
  z.object({ type: z.literal("setStations"), enabled: z.boolean() }),
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("backToLobby") }),
  /** Take the seat back from the bot that is playing for you. */
  z.object({ type: z.literal("takeOver") }),
  /** `turn` makes a late click after a timeout harmless. */
  z.object({ type: z.literal("action"), turn: z.number().int(), action }),
  z.object({ type: z.literal("ping") }),
]);

export type ClientMessage = z.infer<typeof clientMessage>;

export interface SeatView {
  id: string;
  name: string;
  /** Index into the player colours; stays the same for the whole room. */
  color: number;
  bot: BotLevel | null;
  connected: boolean;
  /** A bot is playing for this person until they come back. */
  autoplay: boolean;
}

export interface RoomView {
  code: string;
  seats: SeatView[];
  hostId: string;
  youId: string;
  /** The map for the next game in this room, or for the one in progress. */
  mapId: MapId;
  turnSeconds: number;
  /** Whether games in this room use the tunnel rule. */
  tunnels: boolean;
  /** Whether games in this room use the station rule. */
  stations: boolean;
  /** Milliseconds until the server acts for the current player, if a timer runs. */
  timeLeftMs: number | null;
  game: GameView | null;
}

export type ErrorCode =
  | RuleErrorCode
  | "badMessage"
  | "rateLimited"
  | "serverFull"
  | "roomNotFound"
  | "roomFull"
  | "gameAlreadyStarted"
  | "notHost"
  | "notEnoughPlayers"
  | "turnPassed";

/** "replaced": the same seat was opened in another tab. */
export type ClosedReason = "left" | "removed" | "replaced" | "roomNotFound" | "sessionExpired";

export type ServerMessage =
  | { type: "joined"; code: string; token: string }
  | { type: "room"; room: RoomView }
  | { type: "error"; code: ErrorCode }
  /** The session is over; the client should forget its token. */
  | { type: "closed"; reason: ClosedReason }
  | { type: "pong" };
