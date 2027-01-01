import { GameError } from "../core/game";
import { shuffle, type Rng } from "../core/rng";
import {
  BONUS_FROM,
  CARD_COUNTS,
  CARD_PRICES,
  HELP,
  harboursOf,
  isPlaced,
  MOST_CARDS,
  OPEN_CARDS,
  rainTiles,
  safeGoods,
  suggestHelp,
  yieldOf,
} from "./cards";
import { COSTS, covers, goods, minus, pickOne, plus, total } from "./goods";
import { createLand } from "./land";
import { mapOf, MAPS, type MapId } from "./map";
import {
  bonusesOf,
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
  CARDS,
  DEALS_PER_TURN,
  MAX_PLAYERS,
  MIN_PLAYERS,
  WINNING_POINTS,
  type Action,
  type Bonus,
  type Card,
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
  | "noDealsLeft"
  | "wrongHelp"
  | "cardNotOpen"
  | "cardOwned"
  | "cardsFull"
  | "cardNotYours"
  | "cardPlayed"
  | "boarsHome"
  | "noRainThere";

export class RuleError extends GameError<RuleErrorCode> {}

const LOG_LENGTH = 80;
const BOARS_ROLL = 7;

type ActionOf<Type extends Action["type"]> = Extract<Action, { type: Type }>;
/** An event without the parts that are always filled in the same way. */
type NewEvent = GameEvent extends infer Each ? (Each extends GameEvent ? Omit<Each, "seq"> : never) : never;

export function createGame(map: MapId, playerCount: number, rng: Rng): GameState {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new Error(`Cannot play with ${playerCount} players`);
  }
  const land = createLand(map, rng);
  const first = Math.floor(rng() * playerCount);
  const perPlayer = <T>(value: () => T) => Array.from({ length: playerCount }, value);
  const state: GameState = {
    phase: "settle",
    turn: 0,
    current: first,
    first,
    land,
    buildings: MAPS[map].spots.map(() => null),
    roads: MAPS[map].paths.map(() => null),
    boars: land.terrain.indexOf("volcano"),
    bonuses: { harbour: null, market: null },
    placed: perPlayer(() => []),
    wind: false,
    hands: perPlayer(() => goods()),
    dice: null,
    toDrop: Array<number>(playerCount).fill(0),
    deal: null,
    dealsLeft: DEALS_PER_TURN,
    dealsMade: perPlayer(() => 0),
    dealCounted: false,
    openCards: [],
    cards: perPlayer(() => []),
    cardPlayed: false,
    helping: false,
    log: [],
    results: null,
    deck: shuffle(CARDS.flatMap((card) => Array<Card>(CARD_COUNTS[card]).fill(card)), rng),
    discard: [],
    nextId: 1,
  };
  fillHall(state, rng);
  return state;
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
    case "buyCard":
      return buyCard(state, action, rng);
    case "playCard":
      return playCard(state, action);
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
  const place = mapOf(state).spots[spot]!;
  if (!place.paths.includes(path)) throw new RuleError("noRoadThere");
  const { current: player, turn, first } = state;
  const count = state.hands.length;
  state.buildings[spot] = { player, town: false };
  state.roads[path] = player;
  note(state, { type: "settle", player, spot });
  award(state, "harbour", state.hands.map((_, i) => harboursOf(state, i)));

  // The second village brings the first goods.
  if (turn >= count) {
    for (const tile of place.tiles) {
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
  state.dealCounted = false;
  state.cardPlayed = false;
  state.helping = false;
  state.wind = false;
}

// ---------------------------------------------------------------- dice and boars

function roll(state: GameState, rng: Rng) {
  const die = () => 1 + Math.floor(rng() * 6);
  const dice: [number, number] = [die(), die()];
  const number = dice[0] + dice[1];
  const harvest = mapOf(state).tiles.filter(({ id }) => state.land.numbers[id] === number).reduce(
    (sum, { id }) => {
      const more = yieldOf(state, id);
      return sum.map((each, i) => plus(each, more[i]!));
    },
    state.hands.map(() => goods()),
  );
  state.dice = dice;
  state.hands = state.hands.map((hand, i) => plus(hand, harvest[i]!));
  note(state, { type: "roll", player: state.current, dice, harvest });

  if (number !== BOARS_ROLL) {
    state.phase = "trade";
    return;
  }
  state.toDrop = state.hands.map((hand, i) => (total(hand) > safeGoods(state, i) ? Math.floor(total(hand) / 2) : 0));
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
  // The night watch drives the thief away, once.
  const guarded = victim !== null && state.placed[victim]!.includes("nightWatch");
  if (guarded) {
    state.placed[victim] = state.placed[victim]!.filter((card) => card !== "nightWatch");
    state.discard.push("nightWatch");
  }
  const resource = victim === null || guarded ? null : pickOne(state.hands[victim]!, rng);
  if (victim !== null && resource) {
    state.hands[victim]![resource]--;
    state.hands[player]![resource]++;
  }
  note(state, { type: "boars", player, tile, victim, resource, guarded });
  state.phase = "trade";
}

// ---------------------------------------------------------------- building

function pay(state: GameState, player: number, price: Goods) {
  const hand = state.hands[player]!;
  if (!covers(hand, price)) throw new RuleError("notEnoughGoods");
  state.hands[player] = minus(hand, price);
}

function build(state: GameState, { piece, at, help }: ActionOf<"build">) {
  const { current: player } = state;
  const error = placeError(state, player, piece, at);
  if (error) throw new RuleError(error);
  const price = COSTS[piece];
  if (help && (!state.helping || total(help) > HELP || !covers(price, help))) throw new RuleError("wrongHelp");
  pay(state, player, state.helping ? minus(price, help ?? suggestHelp(state.hands[player]!, price)) : price);
  state.helping = false;
  if (piece === "road") state.roads[at] = player;
  else state.buildings[at] = { player, town: piece === "town" };
  note(state, { type: "build", player, piece, at });
  award(state, "harbour", state.hands.map((_, i) => harboursOf(state, i)));
  finishIfWon(state);
}

// ---------------------------------------------------------------- cards and bonus points

/** Puts new cards on sale, different ones as far as there are any. */
function fillHall(state: GameState, rng: Rng) {
  while (state.openCards.length < OPEN_CARDS) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard, rng);
      state.discard = [];
    }
    if (state.deck.length === 0) return;
    const fresh = state.deck.findIndex((card) => !state.openCards.includes(card));
    state.openCards.push(...state.deck.splice(Math.max(0, fresh), 1));
  }
}

function buyCard(state: GameState, { card }: ActionOf<"buyCard">, rng: Rng) {
  const { current: player } = state;
  const [cards, placed] = [state.cards[player]!, state.placed[player]!];
  const slot = state.openCards.indexOf(card);
  if (slot < 0) throw new RuleError("cardNotOpen");
  if (placed.includes(card)) throw new RuleError("cardOwned");
  if (!isPlaced(card) && cards.length >= MOST_CARDS) throw new RuleError("cardsFull");
  pay(state, player, CARD_PRICES[card]);
  (isPlaced(card) ? placed : cards).push(card);
  state.openCards.splice(slot, 1);
  fillHall(state, rng);
  note(state, { type: "buyCard", player, card });
}

function playCard(state: GameState, { card, tile }: ActionOf<"playCard">) {
  const { current: player } = state;
  const cards = state.cards[player]!;
  const slot = cards.indexOf(card);
  if (slot < 0) throw new RuleError("cardNotYours");
  if (state.cardPlayed) throw new RuleError("cardPlayed");
  let harvest: Goods[] | null = null;
  switch (card) {
    case "eastWind":
      state.wind = true;
      break;
    case "teamwork":
      state.helping = true;
      break;
    case "boarTamer": {
      const home = state.land.terrain.indexOf("volcano");
      if (state.boars === home) throw new RuleError("boarsHome");
      state.boars = home;
      break;
    }
    case "rains": {
      if (tile === null || !rainTiles(state, player).includes(tile)) throw new RuleError("noRainThere");
      harvest = yieldOf(state, tile);
      state.hands = state.hands.map((hand, i) => plus(hand, harvest![i]!));
    }
  }
  cards.splice(slot, 1);
  state.discard.push(card);
  state.cardPlayed = true;
  note(state, { type: "playCard", player, card, tile: harvest && tile, harvest });
}

/** Gives a bonus to whoever has the most. Whoever already has it keeps it when it is a tie. */
function award(state: GameState, bonus: Bonus, counts: number[]) {
  const from = state.bonuses[bonus];
  const most = Math.max(...counts);
  if (most < BONUS_FROM || (from !== null && counts[from] === most)) return;
  // Only the current player can have got any further.
  const { current: player } = state;
  state.bonuses[bonus] = player;
  note(state, { type: "bonus", player, bonus, from });
}

function finishIfWon(state: GameState) {
  if (pointsOf(state, state.current) >= WINNING_POINTS) finish(state);
}

// ---------------------------------------------------------------- trading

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
  // One per turn, so that two friends cannot swap the same goods back and forth for it.
  if (state.dealCounted) return;
  state.dealCounted = true;
  state.dealsMade[player]!++;
  award(state, "market", state.dealsMade);
  finishIfWon(state);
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
    return { player, points: pointsOf(state, player), villages: village, towns: town, roads: road, bonuses: bonusesOf(state, player) };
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
  const { hands, nextId: _nextId, deck: _deck, discard: _discard, log, ...shared } = state;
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
