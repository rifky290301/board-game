import { GAMES, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, type GameId, type GameTypes } from "@kj/game";
import { DEFAULT_PACE, Room, RoomError, type Pace } from "./room";

/** Long enough to switch apps to share the code, or to come back after lunch. */
const EMPTY_ROOM_TTL_MS = 30 * 60_000;

export class RoomRegistry {
  private readonly rooms = new Map<string, Room>();

  constructor(
    private readonly maxRooms: number,
    private readonly pace: Pace = DEFAULT_PACE,
  ) {}

  get size() {
    return this.rooms.size;
  }

  create(gameId: GameId, settings: object): Room {
    if (this.rooms.size >= this.maxRooms) this.sweep();
    if (this.rooms.size >= this.maxRooms) throw new RoomError("serverFull");
    let code: string;
    do code = randomCode();
    while (this.rooms.has(code));
    const room: Room = new Room<GameTypes>(code, GAMES[gameId], settings, this.pace);
    this.rooms.set(code, room);
    return room;
  }

  get(code: string): Room {
    const room = this.rooms.get(code);
    if (!room) throw new RoomError("roomNotFound");
    return room;
  }

  sweep(now = Date.now()) {
    for (const room of this.rooms.values()) {
      const expired = room.emptySince !== null && now - room.emptySince > EMPTY_ROOM_TTL_MS;
      if (expired || room.abandoned) this.remove(room);
    }
  }

  removeIfAbandoned(room: Room) {
    if (room.abandoned) this.remove(room);
  }

  private remove(room: Room) {
    room.dispose();
    this.rooms.delete(room.code);
  }
}

function randomCode(): string {
  const limit = 256 - (256 % ROOM_CODE_ALPHABET.length);
  let code = "";
  while (code.length < ROOM_CODE_LENGTH) {
    const byte = crypto.getRandomValues(new Uint8Array(1))[0]!;
    // Skip the uneven tail so that every letter is equally likely.
    if (byte < limit) code += ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length];
  }
  return code;
}
