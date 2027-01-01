import {
  DEFAULT_TURN_SECONDS,
  GameError,
  secureRng,
  type BotLevel,
  type ClosedReason,
  type ErrorCode,
  type GameModule,
  type GameTypes,
  type RoomView,
  type Schema,
  type ServerMessage,
} from "@kj/game";

/** The part of a WebSocket that a room needs; tests use a stub. */
export interface Connection {
  send(message: ServerMessage): void;
}

export interface Pace {
  /** Pause before a bot moves, so that people can follow the game. Games can stretch it. */
  botDelayMs: number;
  /** How long a dropped player keeps their seat before a bot plays for them. */
  graceMs: number;
}

export const DEFAULT_PACE: Pace = { botDelayMs: 1100, graceMs: 15_000 };

const STAND_IN_LEVEL: BotLevel = "medium";
/** After this many missed turns in a row a bot takes over, so others do not keep waiting. */
const MISSED_TURNS_LIMIT = 2;
const RETURN_SECONDS = 20;

const BOT_NAMES = ["Bang Jampang", "Mpok Nori", "Si Doel", "Mandor", "Nyai Dasima", "Ondel"];

export interface Seat {
  id: string;
  name: string;
  color: number;
  bot: BotLevel | null;
  /** Secret that lets a person return to this seat. */
  token: string | null;
  connection: Connection | null;
  /** A bot plays for this person: dropped, left, or missed several turns. */
  away: boolean;
  left: boolean;
  missedTurns: number;
  /** The last phase and turn in which this person did something. */
  lastActive: string;
  graceTimer: Timer | null;
}

export class RoomError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
    this.name = "RoomError";
  }
}

/** Seats, bots and the clock around one game. What the rules are is up to `rules`. */
export class Room<T extends GameTypes = GameTypes> {
  readonly seats: Seat[] = [];
  game: T["state"] | null = null;
  settings: T["settings"];
  turnSeconds: number = DEFAULT_TURN_SECONDS;
  /** When the last person disconnected; null while anyone is here. */
  emptySince: number | null = Date.now();

  /** Runs until `deadline`. */
  private timer: Timer | null = null;
  /** One for each seat that a bot is about to move for. */
  private readonly botTimers = new Map<number, Timer>();
  private deadline: number | null = null;
  /** The phase and turn that `deadline` belongs to. */
  private clockKey = "";

  constructor(
    readonly code: string,
    private readonly rules: GameModule<T>,
    settings: object = {},
    private readonly pace: Pace = DEFAULT_PACE,
  ) {
    this.settings = check(rules.settings, settings);
  }

  // ---------------------------------------------------------------- seats

  addPerson(name: string, connection: Connection): Seat {
    const seat = this.addSeat({ name: this.uniqueName(name), bot: null });
    seat.token = randomToken();
    seat.connection = connection;
    this.emptySince = null;
    this.update();
    return seat;
  }

  addBot(level: BotLevel) {
    const free = BOT_NAMES.filter((name) => !this.seats.some((s) => s.name === name));
    this.addSeat({ name: free[0] ?? this.uniqueName("Bot"), bot: level });
    this.update();
  }

  private addSeat({ name, bot }: Pick<Seat, "name" | "bot">): Seat {
    if (this.game) throw new RoomError("gameAlreadyStarted");
    if (this.seats.length >= this.rules.maxPlayers) throw new RoomError("roomFull");
    const used = new Set(this.seats.map((s) => s.color));
    let color = 0;
    while (used.has(color)) color++;
    const seat: Seat = {
      id: crypto.randomUUID(),
      name,
      color,
      bot,
      token: null,
      connection: null,
      away: false,
      left: false,
      missedTurns: 0,
      lastActive: "",
      graceTimer: null,
    };
    this.seats.push(seat);
    return seat;
  }

  private uniqueName(name: string): string {
    const taken = (candidate: string) => this.seats.some((s) => s.name === candidate);
    let result = name;
    for (let n = 2; taken(result); n++) result = `${name} ${n}`;
    return result;
  }

  get host(): Seat | undefined {
    const people = this.seats.filter((s) => !s.bot && !s.left);
    return people.find((s) => !s.away) ?? people[0];
  }

  resume(token: string, connection: Connection): Seat {
    const seat = this.seats.find((s) => s.token === token && !s.left);
    if (!seat) throw new RoomError("roomNotFound");
    if (seat.connection && seat.connection !== connection) close(seat.connection, "replaced");
    seat.connection = connection;
    this.emptySince = null;
    this.takeOver(seat);
    return seat;
  }

  /** The person plays for themselves again. */
  takeOver(seat: Seat) {
    if (seat.graceTimer) clearTimeout(seat.graceTimer);
    seat.graceTimer = null;
    seat.missedTurns = 0;
    if (seat.away) {
      seat.away = false;
      this.allowAtLeast(RETURN_SECONDS);
    }
    this.update();
  }

  disconnect(seat: Seat, connection: Connection) {
    // A newer tab may already have taken the seat.
    if (seat.connection !== connection) return;
    seat.connection = null;
    seat.graceTimer = setTimeout(() => {
      seat.graceTimer = null;
      seat.away = true;
      this.update();
    }, this.pace.graceMs);
    this.noteIfEmpty();
    this.update();
  }

  leave(seat: Seat) {
    if (seat.connection) close(seat.connection, "left");
    this.vacate(seat);
  }

  removeSeat(seatId: string) {
    if (this.game) throw new RoomError("gameAlreadyStarted");
    const seat = this.seats.find((s) => s.id === seatId);
    if (!seat || seat === this.host) return;
    if (seat.connection) close(seat.connection, "removed");
    this.vacate(seat);
  }

  private vacate(seat: Seat) {
    if (seat.graceTimer) clearTimeout(seat.graceTimer);
    seat.graceTimer = null;
    seat.connection = null;
    seat.token = null;
    if (this.game) {
      seat.left = true;
      seat.away = true;
    } else {
      this.seats.splice(this.seats.indexOf(seat), 1);
    }
    this.noteIfEmpty();
    this.update();
  }

  private get anyoneHere(): boolean {
    return this.seats.some((s) => s.connection);
  }

  /** True once nobody can come back, because every person left on purpose. */
  get abandoned(): boolean {
    return !this.seats.some((s) => !s.bot && !s.left);
  }

  private noteIfEmpty() {
    if (!this.anyoneHere) this.emptySince ??= Date.now();
  }

  // ---------------------------------------------------------------- game

  /** Settings that are not in `changes` stay as they are. */
  setSettings(changes: object) {
    if (this.game) throw new RoomError("gameAlreadyStarted");
    this.settings = check(this.rules.settings, { ...this.settings, ...changes });
    this.update();
  }

  setTurnSeconds(seconds: number) {
    if (this.game) throw new RoomError("gameAlreadyStarted");
    this.turnSeconds = seconds;
    this.update();
  }

  start() {
    if (this.game) throw new RoomError("gameAlreadyStarted");
    if (this.seats.length < this.rules.minPlayers) throw new RoomError("notEnoughPlayers");
    this.game = this.rules.create(this.settings, this.seats.length, secureRng);
    this.clockKey = "";
    for (const seat of this.seats) seat.lastActive = "";
    this.update();
  }

  backToLobby() {
    if (this.game?.phase !== "finished") return;
    this.game = null;
    for (const seat of this.seats.filter((s) => s.left)) {
      this.seats.splice(this.seats.indexOf(seat), 1);
    }
    this.update();
  }

  /** `action` comes straight from a client. */
  act(seat: Seat, turn: number, action: unknown) {
    const { game, rules } = this;
    if (!game) return;
    const checked = check(rules.action, action);
    // The timer may have ended this turn while the click was on its way.
    if (game.turn !== turn) throw new RoomError("turnPassed");
    this.moveTo(rules.apply(game, this.seats.indexOf(seat), checked, secureRng));
    seat.missedTurns = 0;
    seat.lastActive = this.clockKey;
    seat.away = false;
    this.update();
  }

  private moveTo(next: T["state"]) {
    const seconds = this.rules.decisionSeconds(this.game!, next);
    this.game = next;
    this.allowAtLeast(seconds);
  }

  /** Makes one move for this seat: what a bot would do, or what the game wants when time is up. */
  private autoMove(index: number, timeUp = false) {
    const seat = this.seats[index]!;
    const game = this.game!;
    const { rules } = this;
    const level = seat.bot ?? STAND_IN_LEVEL;
    try {
      const action =
        (timeUp && rules.timeUpAction?.(game, index)) ||
        rules.chooseBotAction(rules.viewFor(game, index), level, secureRng);
      this.moveTo(rules.apply(game, index, action, secureRng));
    } catch (error) {
      // Should never happen, but one bad move must not freeze the room for everyone.
      console.error(`Bot failed in room ${this.code}`, error);
      this.moveTo(this.fallbackMove(game, index));
    }
  }

  private fallbackMove(game: T["state"], index: number): T["state"] {
    for (const action of this.rules.fallbackActions(game, index)) {
      try {
        return this.rules.apply(game, index, action, secureRng);
      } catch (error) {
        if (!(error instanceof GameError)) throw error;
      }
    }
    throw new Error("No legal move found");
  }

  private waitingFor(): number[] {
    const game = this.game;
    return game ? this.seats.flatMap((_, i) => (this.rules.mustAct(game, i) ? [i] : [])) : [];
  }

  /** Decides what happens next without anyone clicking: bot moves and a timeout. */
  private schedule() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const waiting = this.waitingFor();
    const game = this.game;
    // The game pauses while nobody is watching, so a solo player can return to it.
    if (!game || waiting.length === 0 || !this.anyoneHere) return this.stopBots();

    const key = `${game.phase}:${game.turn}`;
    if (this.clockKey !== key) {
      this.clockKey = key;
      const seconds = this.rules.clockSeconds(game, this.turnSeconds);
      this.deadline = seconds > 0 ? Date.now() + seconds * 1000 : null;
      this.stopBots();
    }

    const bots = waiting.filter((i) => this.seats[i]!.bot || this.seats[i]!.away);
    const people = bots.length < waiting.length;
    this.scheduleBots(bots, this.pace.botDelayMs * this.rules.botPace(game, people));
    if (people && this.deadline !== null) {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.timeOut();
        this.update();
      }, Math.max(0, this.deadline - Date.now()));
    }
  }

  /**
   * Every bot has its own timer, which keeps running while others act. Otherwise one busy
   * person could keep all bots from moving.
   */
  private scheduleBots(bots: number[], delayMs: number) {
    for (const index of this.botTimers.keys()) if (!bots.includes(index)) this.stopBot(index);
    const idle = bots.filter((index) => !this.botTimers.has(index));
    idle.forEach((index, i) => {
      const run = () => {
        this.botTimers.delete(index);
        this.autoMove(index);
        this.update();
      };
      // Spread out, so that they do not all move at once.
      this.botTimers.set(index, setTimeout(run, delayMs * (1 + i / idle.length)));
    });
  }

  private stopBot(index: number) {
    clearTimeout(this.botTimers.get(index));
    this.botTimers.delete(index);
  }

  private stopBots() {
    for (const index of this.botTimers.keys()) this.stopBot(index);
  }

  /** Extends a running clock that has less time left than this. */
  private allowAtLeast(seconds: number) {
    if (this.deadline !== null && seconds > 0) {
      this.deadline = Math.max(this.deadline, Date.now() + seconds * 1000);
    }
  }

  /** Time is up: finish the turn of everyone the game is waiting for. */
  private timeOut() {
    const key = this.clockKey;
    const { turn, phase } = this.game!;
    for (const index of this.waitingFor()) {
      const seat = this.seats[index]!;
      // Whoever was busy until the last second has not missed anything.
      if (!seat.bot && seat.lastActive !== key) seat.missedTurns++;
      if (seat.missedTurns >= MISSED_TURNS_LIMIT) seat.away = true;
      const unfinished = () => {
        const game = this.game!;
        return game.turn === turn && game.phase === phase && this.rules.mustAct(game, index);
      };
      while (unfinished()) this.autoMove(index, true);
    }
  }

  // ---------------------------------------------------------------- sync

  private update() {
    this.schedule();
    for (const seat of this.seats) {
      seat.connection?.send({ type: "room", room: this.viewFor(seat) });
    }
  }

  private viewFor(seat: Seat): RoomView {
    const index = this.seats.indexOf(seat);
    const personToMove = this.waitingFor().some((i) => !this.seats[i]!.bot && !this.seats[i]!.away);
    const { rules, game, settings } = this;
    const view = {
      code: this.code,
      gameId: rules.id,
      seats: this.seats.map((s) => ({
        id: s.id,
        name: s.name,
        color: s.color,
        bot: s.bot,
        connected: s.bot !== null || s.connection !== null,
        autoplay: s.bot === null && s.away,
      })),
      hostId: this.host?.id ?? "",
      youId: seat.id,
      settings,
      turnSeconds: this.turnSeconds,
      timeLeftMs:
        this.deadline !== null && personToMove ? Math.max(0, this.deadline - Date.now()) : null,
      game: game && rules.viewFor(game, index),
    };
    // The id, the settings and the game all come from the same rules, so they belong together.
    return view as RoomView;
  }

  dispose() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.stopBots();
    for (const seat of this.seats) if (seat.graceTimer) clearTimeout(seat.graceTimer);
  }
}

/** Refuses anything from a client that does not have the right form. */
function check<Value>(schema: Schema<Value>, value: unknown): Value {
  const result = schema.safeParse(value);
  if (!result.success) throw new RoomError("badMessage");
  return result.data;
}

function close(connection: Connection, reason: ClosedReason) {
  connection.send({ type: "closed", reason });
}

function randomToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString("base64url");
}
