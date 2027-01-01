import type { Action, GameState, GameView, Onto } from "../types";
import { isJoker, type Card } from "./cards";
import { Arranger, comboOf, placings, type Combo, type Placing } from "./combos";

/** The open side of the game and the cards of the player whose turn it is. */
export interface Seat {
  hand: readonly Card[];
  shown: readonly Combo[];
  pile: readonly Card[];
  takeLimit: number;
}

export type MoveErrorCode =
  | "alreadyDrawn"
  | "drawFirst"
  | "tooManyDiscards"
  | "cardNotInHand"
  | "notACombination"
  | "deepestCardFirst"
  | "needsHandCard"
  | "runFirst"
  | "keepOneCard"
  | "cannotClose";

export function seatOf(game: GameView): Seat {
  const { you, players, pile, takeLimit } = game;
  return { hand: you.hand, shown: players[you.index]!.shown, pile, takeLimit };
}

export function seatIn({ players, pile, takeLimit }: GameState, player: number): Seat {
  const { hand, shown } = players[player]!;
  return { hand, shown, pile, takeLimit };
}

/** What these cards make, on their own or added to a combination on the table. */
export function placedCombo(shown: readonly Combo[], cards: readonly Card[], onto: Onto): Combo | null {
  if (cards.length === 0 || new Set(cards).size < cards.length) return null;
  if (onto === null) return comboOf(cards);
  const combo = shown[onto];
  return combo ? comboOf([...combo.cards, ...cards]) : null;
}

const hasRun = (shown: readonly Combo[]) => shown.some(({ kind }) => kind === "run");

export function showProblem({ hand, shown }: Seat, cards: readonly Card[], onto: Onto): MoveErrorCode | null {
  if (!cards.every((card) => hand.includes(card))) return "cardNotInHand";
  if (!placedCombo(shown, cards, onto)) return "notACombination";
  return cards.length < hand.length ? null : "keepOneCard";
}

export function takeProblem(
  { hand, shown, pile, takeLimit }: Seat,
  { count, cards, onto }: Pick<Extract<Action, { type: "take" }>, "count" | "cards" | "onto">,
): MoveErrorCode | null {
  if (count < 1 || count > Math.min(takeLimit, pile.length)) return "tooManyDiscards";
  const taken = pile.slice(-count);
  if (!cards.every((card) => hand.includes(card) || taken.includes(card))) return "cardNotInHand";
  if (!cards.includes(taken[0]!)) return "deepestCardFirst";
  const combo = placedCombo(shown, cards, onto);
  if (!combo) return "notACombination";
  if (onto === null && !cards.some((card) => hand.includes(card))) return "needsHandCard";
  if (combo.kind === "set" && !hasRun(shown)) return "runFirst";
  // Something has to be left to discard or to close with.
  return cards.length < hand.length + count ? null : "keepOneCard";
}

export interface TakeOption extends Placing {
  count: number;
}

/** Every way to take this many discards, without the ones that only waste a joker. */
export function takeOptions(seat: Seat, count: number): TakeOption[] {
  const { hand, shown, pile } = seat;
  if (count < 1 || count > Math.min(seat.takeLimit, pile.length)) return [];
  const taken = pile.slice(-count);
  const jokers = (cards: readonly Card[]) => cards.filter(isJoker).length;
  return placings([...hand, ...taken], shown)
    .filter(({ cards, onto }) => cards.includes(taken[0]!) && !takeProblem(seat, { count, cards, onto }))
    .map((placing) => ({ ...placing, count }))
    .sort((a, b) => jokers(a.cards) - jokers(b.cards) || b.cards.length - a.cards.length);
}

/** The cards that can close the round now, once a card has been drawn. */
export function closers({ hand, shown }: Seat): Card[] {
  return new Arranger(hand, shown).closers();
}
