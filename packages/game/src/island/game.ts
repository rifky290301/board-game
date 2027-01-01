import { GameError } from "../core/game";
import type { Rng } from "../core/rng";
import { COSTS, covers, goods, minus, pickOne, plus, total } from "./goods";
import { createLand } from "./land";
import { PATHS, SPOTS, TILES } from "./map";
import {
  countPieces,
  isValidDeal,
  marketRate,
  placeError,
  pointsOf,
  spotError,
  victimsAt,
  type PlaceError,
} from "./rules";
import {
  DEALS_PER_TURN,
  MAX_PLAYERS,
  MIN_PLAYERS,
  SAFE_GOODS,
  WINNING_POINTS,
  type Action,
  type GameEvent,
  type GameState,
  type GameView,
  type Goods,
  type Result,
} from "./types";

export type RuleErrorCode =
  | PlaceError
  | "gameFinished"
  | "notYourTurn"
  | "notNow"
  | "notEnoughGoods"
  | "wrongDrop"
  | "wrongTile"
  | "wrongVictim"
  | "wrongDeal"
  | "dealOpen"
  | "dealGone"
  | "noDealsLeft";

export class RuleError extends GameError<RuleErrorCode> {}

const LOG_LENGTH = 80;
const BOARS_ROLL = 7;

type ActionOf<Type extends Action["type"]> = Extract<Action, { type: Type }>;
/** An event without the parts that are always filled in the same way. */
type NewEvent = GameEvent extends infer Each ? (Each extends GameEvent ? Omit<Each, "seq"> : never) : never;

export function createGame(playerCount: number, rng: Rng): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Cannot play with ${playerCount} players`);
  }
  const land = createLand(rng);
  const first = Math.floor(rng() * playerCount);
  return {
    phase: "settle",
    turn: 0,
    current: first,
    first,
    land,
    buildings: SPOTS.map(() => null),
    roads: PATHS.map(() => null),
    boars: land.terrain.indexOf("volcano"),
    hands: Array.from({ length: playerCount }, () => goods()),
    dice: null,
    toDrop: Array<number>(playerCount).fill(0),
    deal: null,
    dealsLeft: DEALS_PER_TURN,
    log: [],
    results: null,
    nextId: 1,
  };
}

export function mustAct({ phase, current, toDrop, deal }: GameState, player: number): boolean {
  if (phase === "finished") return false;
  if (phase === "drop") return toDrop[player]! > 0;
  if (!deal) return current === player;
  // First everyone answers, and then the current player chooses.
  const waiting = deal.answers.includes(null);
  return waiting ? deal.answers[player] === null : current === player;
}

export function applyAction(before: GameState, player: number, action: Action, rng: Rng): GameState {
  if (before.phase === "finished") throw new RuleError("gameFinished");
  const state = structuredClone(before);
  if (action.type === "drop") drop(state, player, action);
  else if (action.type === "answer") answer(state, player, action);
  else {
    if (state.current !== player) throw new RuleError("notYourTurn");
    actInTurn(state, action, rng);
  }
  return state;
}

function actInTurn(state: GameState, action: Exclude<Action, ActionOf<"drop" | "answer">>, rng: Rng) {
  const inPhase = (phase: GameState["phase"]) => {
    if (state.phase !== phase) throw new RuleError("notNow");
  };
  switch (action.type) {
    case "settle":
      inPhase("settle");
      return settle(state, action);
    case "roll":
      inPhase("roll");
      return roll(state, rng);
    case "moveBoars":
      inPhase("boars");
      return moveBoars(state, action, rng);
  }
  inPhase("trade");
  if (action.type === "closeDeal") return closeDeal(state, action);
  if (state.deal) throw new RuleError("dealOpen");
  switch (action.type) {
    case "build":
      return build(state, action);
    case "market":
      return market(state, action);
    case "propose":
      return propose(state, action);
    case "endTurn":
      return startTurn(state, (state.current + 1) % state.hands.length);
  }
}

// ---------------------------------------------------------------- the first villages

function settle(state: GameState, { spot, path }: ActionOf<"settle">) {
  const error = spotError(state, spot);
  if (error) throw new RuleError(error);
  if (!SPOTS[spot]!.paths.includes(path)) throw new RuleError("noRoadThere");
  const { current: player, turn, first } = state;
  const count = state.hands.length;
  state.buildings[spot] = { player, town: false };
  state.roads[path] = player;
  note(state, { type: "settle", player, spot });

  // The second village brings the first goods.
  if (turn >= count) {
    for (const tile of SPOTS[spot]!.tiles) {
      const terrain = state.land.terrain[tile]!;
      if (terrain !== "volcano") state.hands[player]![terrain]++;
    }
  }
  const next = turn + 1;
  if (next === 2 * count) return startTurn(state, first);
  // Around the table and back, so that whoever chose last chooses twice in a row.
  state.turn = next;
  state.current = (first + (next < count ? next : 2 * count - 1 - next)) % count;
}

function startTurn(state: GameState, player: number) {
  state.turn++;
  state.current = player;
  state.phase = "roll";
  state.dice = null;
  state.dealsLeft = DEALS_PER_TURN;
}

// ---------------------------------------------------------------- dice and boars

function roll(state: GameState, rng: Rng) {
  const die = () => 1 + Math.floor(rng() * 6);
  const dice: [number, number] = [die(), die()];
  const number = dice[0] + dice[1];
  const harvest = state.hands.map(() => goods());
  for (const { id, spots } of TILES) {
    const terrain = state.land.terrain[id]!;
    if (state.land.numbers[id] !== number || id === state.boars || terrain === "volcano") continue;
    for (const spot of spots) {
      const building = state.buildings[spot];
      if (building) harvest[building.player]![terrain] += building.town ? 2 : 1;
    }
  }
  state.dice = dice;
  state.hands = state.hands.map((hand, i) => plus(hand, harvest[i]!));
  note(state, { type: "roll", player: state.current, dice, harvest });

  if (number !== BOARS_ROLL) {
    state.phase = "trade";
    return;
  }
  state.toDrop = state.hands.map((hand) => (total(hand) > SAFE_GOODS ? Math.floor(total(hand) / 2) : 0));
  state.phase = state.toDrop.some((count) => count > 0) ? "drop" : "boars";
}

function drop(state: GameState, player: number, { goods: dropped }: ActionOf<"drop">) {
  if (state.phase !== "drop" || state.toDrop[player] === 0) throw new RuleError("notNow");
  if (total(dropped) !== state.toDrop[player]) throw new RuleError("wrongDrop");
  pay(state, player, dropped);
  state.toDrop[player] = 0;
  note(state, { type: "drop", player, goods: dropped });
  if (state.toDrop.every((count) => count === 0)) state.phase = "boars";
}

function moveBoars(state: GameState, { tile, victim }: ActionOf<"moveBoars">, rng: Rng) {
  const { current: player } = state;
  if (tile === state.boars) throw new RuleError("wrongTile");
  const victims = victimsAt(state, tile, player, state.hands.map(total));
  if (victim === null ? victims.length > 0 : !victims.includes(victim)) throw new RuleError("wrongVictim");
  state.boars = tile;
  const resource = victim === null ? null : pickOne(state.hands[victim]!, rng);
  if (victim !== null && resource) {
    state.hands[victim]![resource]--;
    state.hands[player]![resource]++;
  }
  note(state, { type: "boars", player, tile, victim, resource });
  state.phase = "trade";
}

// ---------------------------------------------------------------- building and trading

function pay(state: GameState, player: number, price: Goods) {
  const hand = state.hands[player]!;
  if (!covers(hand, price)) throw new RuleError("notEnoughGoods");
  state.hands[player] = minus(hand, price);
}

function build(state: GameState, { piece, at }: ActionOf<"build">) {
  const { current: player } = state;
  const error = placeError(state, player, piece, at);
  if (error) throw new RuleError(error);
  pay(state, player, COSTS[piece]);
  if (piece === "road") state.roads[at] = player;
  else state.buildings[at] = { player, town: piece === "town" };
  note(state, { type: "build", player, piece, at });
  if (pointsOf(state, player) >= WINNING_POINTS) finish(state);
}

function market(state: GameState, { give, take }: ActionOf<"market">) {
  const { current: player } = state;
  if (give === take) throw new RuleError("wrongDeal");
  const count = marketRate(state, player, give);
  pay(state, player, goods({ [give]: count }));
  state.hands[player]![take]++;
  note(state, { type: "market", player, give, count, take });
}

function propose(state: GameState, { give, take }: ActionOf<"propose">) {
  const { current: player } = state;
  if (!isValidDeal(give, take)) throw new RuleError("wrongDeal");
  if (state.dealsLeft === 0) throw new RuleError("noDealsLeft");
  if (!covers(state.hands[player]!, give)) throw new RuleError("notEnoughGoods");
  state.dealsLeft--;
  // Whoever does not have the goods cannot agree, so there is no need to wait for them.
  const answers = state.hands.map((hand, i) => (i === player || !covers(hand, take) ? false : null));
  state.deal = { id: state.nextId++, give, take, answers };
  closeIfRefused(state);
}

function answer(state: GameState, player: number, { dealId, agree }: ActionOf<"answer">) {
  const { deal } = state;
  if (deal?.id !== dealId || deal.answers[player] !== null) throw new RuleError("dealGone");
  deal.answers[player] = agree;
  closeIfRefused(state);
}

function closeIfRefused(state: GameState) {
  if (state.deal!.answers.every((each) => each === false)) endDeal(state);
}

function closeDeal(state: GameState, { dealId, partner }: ActionOf<"closeDeal">) {
  const { deal, current: player } = state;
  if (deal?.id !== dealId) throw new RuleError("dealGone");
  if (partner === null) return endDeal(state);
  if (!deal.answers[partner]) throw new RuleError("wrongDeal");
  const { give, take } = deal;
  // Nobody can spend anything while a deal is open, so both still have their goods.
  state.hands[player] = plus(minus(state.hands[player]!, give), take);
  state.hands[partner] = plus(minus(state.hands[partner]!, take), give);
  state.deal = null;
  note(state, { type: "deal", player, partner, give, take });
}

function endDeal(state: GameState) {
  const { give, take } = state.deal!;
  state.deal = null;
  note(state, { type: "noDeal", player: state.current, give, take });
}

// ---------------------------------------------------------------- the end, and what players see

function finish(state: GameState) {
  const scores = state.hands.map((_, player) => {
    const { village, town, road } = countPieces(state, player);
    return { player, points: pointsOf(state, player), villages: village, towns: town, roads: road };
  });
  state.phase = "finished";
  state.results = scores
    .map((score): Result => ({ ...score, rank: 1 + scores.filter(({ points }) => points > score.points).length }))
    .sort((a, b) => a.rank - b.rank);
}

function note(state: GameState, event: NewEvent) {
  const seq = (state.log.at(-1)?.seq ?? 0) + 1;
  state.log = [...state.log, { ...event, seq }].slice(-LOG_LENGTH);
}

export function viewFor(state: GameState, player: number): GameView {
  const { hands, nextId: _nextId, log, ...shared } = state;
  return {
    ...shared,
    log: log.map((event) => {
      const secret = event.type === "boars" && event.player !== player && event.victim !== player;
      return secret ? { ...event, resource: null } : event;
    }),
    handSizes: hands.map(total),
    you: { index: player, hand: hands[player]! },
  };
}
