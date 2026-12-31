import { z } from "zod";
import { BOT_LEVELS, type BotLevel } from "./core/game";
import {
  GAME_IDS,
  GAMES,
  type ActionOf,
  type GameErrorCode,
  type GameId,
  type SettingsOf,
  type ViewOf,
} from "./games";
import { NAME_MAX_LENGTH, ROOM_CODE_LENGTH, TURN_SECONDS } from "./limits";

const id = z.string().max(64);
const name = z
  .string()
  .transform((value) => value.replace(/[\p{C}\s]+/gu, " ").trim())
  .pipe(z.string().min(1).max(NAME_MAX_LENGTH));
const roomCode = z.string().length(ROOM_CODE_LENGTH).toUpperCase();
const botLevel = z.enum(BOT_LEVELS);
const gameId = z.enum(GAME_IDS);
/** Settings that are left out keep their value, or get the default in a new room. */
const settings = z.record(z.string(), z.unknown());

const validSettings = (message: { gameId: GameId; settings: object }) =>
  GAMES[message.gameId].settings.safeParse(message.settings).success;

/**
 * What the server accepts. Settings and actions differ per game: a room checks those
 * itself, except for a new room, which should not be made at all when they are wrong.
 */
export const clientMessage = z.discriminatedUnion("type", [
  z
    .object({ type: z.literal("createRoom"), name, gameId, settings: settings.default({}) })
    .refine(validSettings),
  /** A private game against bots that starts at once. */
  z
    .object({
      type: z.literal("playBots"),
      name,
      gameId,
      settings: settings.default({}),
      bots: z.array(botLevel).min(1),
    })
    .refine(validSettings)
    .refine(({ gameId, bots }) => bots.length < GAMES[gameId].maxPlayers),
  z.object({ type: z.literal("joinRoom"), code: roomCode, name }),
  z.object({ type: z.literal("resume"), code: roomCode, token: id }),
  z.object({ type: z.literal("leave") }),
  z.object({ type: z.literal("addBot"), level: botLevel }),
  z.object({ type: z.literal("removeSeat"), seatId: id }),
  z.object({ type: z.literal("setSettings"), settings }),
  z.object({
    type: z.literal("setTurnSeconds"),
    seconds: z.union(TURN_SECONDS.map((s) => z.literal(s))),
  }),
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("backToLobby") }),
  /** Take the seat back from the bot that is playing for you. */
  z.object({ type: z.literal("takeOver") }),
  /** `turn` makes a late click after a timeout harmless. */
  z.object({ type: z.literal("action"), turn: z.number().int(), action: z.unknown() }),
  z.object({ type: z.literal("ping") }),
]);

export type ReceivedMessage = z.infer<typeof clientMessage>;

type NewRoom = { [Id in GameId]: { gameId: Id; settings: Partial<SettingsOf<Id>> } }[GameId];

/** What a client can send: the same messages, with the parts that differ per game filled in. */
export type ClientMessage =
  | Exclude<ReceivedMessage, { type: "createRoom" | "playBots" | "setSettings" | "action" }>
  | ({ type: "createRoom"; name: string } & NewRoom)
  | ({ type: "playBots"; name: string; bots: BotLevel[] } & NewRoom)
  | { type: "setSettings"; settings: Partial<SettingsOf<GameId>> }
  | { type: "action"; turn: number; action: ActionOf<GameId> };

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

interface AnyRoomView {
  code: string;
  seats: SeatView[];
  hostId: string;
  youId: string;
  turnSeconds: number;
  /** Milliseconds until the server acts for the current player, if a timer runs. */
  timeLeftMs: number | null;
}

/** A room as one player sees it. Compare `gameId` to find out which game it plays. */
export type RoomView<Id extends GameId = GameId> = {
  [Each in Id]: AnyRoomView & {
    gameId: Each;
    /** For the next game in this room, or for the one in progress. */
    settings: SettingsOf<Each>;
    game: ViewOf<Each> | null;
  };
}[Id];

export type ErrorCode =
  | GameErrorCode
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
