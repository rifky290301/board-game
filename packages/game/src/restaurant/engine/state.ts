/** Small changes to the state that several rules share. They all change it in place. */
import { shuffle, type Rng } from "../../core/rng";
import type { ActionCard } from "../data/cards";
import { marketOf, type Ingredient, type Market } from "../data/ingredients";
import type { Choice, Deck, GameState, LogEvent, PlayerState } from "../types";
import { RuleError } from "./error";

const LOG_LIMIT = 60;

export function log(state: GameState, event: LogEvent) {
  const seq = (state.log.at(-1)?.seq ?? 0) + 1;
  state.log.push({ ...event, seq });
  if (state.log.length > LOG_LIMIT) state.log.splice(0, state.log.length - LOG_LIMIT);
}

export function addChoice(state: GameState, player: PlayerState, choice: Choice) {
  player.choices.push({ ...choice, id: state.nextId++ });
}

/** Takes one of these items out of a list. False when there is none. */
export function takeOut<T>(list: T[], item: T): boolean {
  const index = list.indexOf(item);
  if (index < 0) return false;
  list.splice(index, 1);
  return true;
}

/** Whether a list has all of these items, counting doubles. */
export function hasAll<T>(list: readonly T[], items: readonly T[]): boolean {
  const rest = [...list];
  return items.every((item) => takeOut(rest, item));
}

export function draw<Card>(deck: Deck<Card>, count: number, rng: Rng): Card[] {
  const cards: Card[] = [];
  while (cards.length < count) {
    if (deck.draw.length === 0) {
      if (deck.discard.length === 0) break;
      deck.draw = shuffle(deck.discard, rng);
      deck.discard = [];
    }
    cards.push(deck.draw.pop()!);
  }
  return cards;
}

export function discardIngredient(state: GameState, item: Ingredient) {
  state.markets[marketOf(item)].discard.push(item);
}

export function charge(player: PlayerState, amount: number) {
  if (player.money < amount) throw new RuleError("notEnoughMoney");
  player.money -= amount;
}

/** Moves money between players, as far as there is any. Returns how much it was. */
export function payTo(from: PlayerState, to: PlayerState, amount: number): number {
  const paid = Math.min(from.money, amount);
  from.money -= paid;
  to.money += paid;
  return paid;
}

/** Removes up to `count` bags, the old ones first. */
export function removeGarbage(player: PlayerState, count: number): number {
  const old = Math.min(player.garbage, count);
  const fresh = Math.min(player.freshGarbage, count - old);
  player.garbage -= old;
  player.freshGarbage -= fresh;
  return old + fresh;
}

/** Takes an ingredient from a display. Nobody can wait for that slot any longer. */
export function takeFromDisplay(state: GameState, market: Market, slot: number): Ingredient {
  const { display } = state.markets[market];
  const item = display[slot];
  if (!item) throw new RuleError("soldOut");
  display[slot] = null;
  for (const { today } of state.players) {
    if (today.place === market && today.want === slot) today.want = null;
  }
  return item;
}

export function takeFromShelf(state: GameState, market: Market): Ingredient {
  const item = state.markets[market].draw.pop();
  if (!item) throw new RuleError("soldOut");
  return item;
}

export function discardCard(state: GameState, player: PlayerState, card: ActionCard) {
  if (!takeOut(player.cards, card)) throw new RuleError("notYourCard");
  state.cards.discard.push(card);
}

export function otherPlayer(state: GameState, player: number, target: number): PlayerState {
  const other = state.players[target];
  if (!other || target === player) throw new RuleError("invalidTarget");
  return other;
}
