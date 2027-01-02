import type { Card } from "@kj/game/jengges";

/** Attributes for the places between which cards move. */
/** Both piles together. */
export const pilesPlace = { "data-piles": "" };
export const stockPlace = { "data-stock": "" };
/** Where the closing card lies, face down. */
export const closingPlace = { "data-closing": "" };
export const cardPlace = (card: Card) => ({ "data-card": card });
/** The cards in the hand of this player. */
export const handPlace = (player: number) => ({ "data-hand": player });
/** The combinations that this player has shown, in the order of the game. */
export const tablePlace = (player: number) => ({ "data-table": player });

const find = (selector: string) => document.querySelector<HTMLElement>(selector);
export const findPiles = () => find("[data-piles]");
export const findStock = () => find("[data-stock]");
export const findClosing = () => find("[data-closing]");
export const findCard = (card: Card) => find(`[data-card="${card}"]`);
export const findHand = (player: number) => find(`[data-hand="${player}"]`);
export const findTable = (player: number) => find(`[data-table="${player}"]`);

/** Where everything lay at one moment. */
export interface Places {
  cards: ReadonlyMap<Card, DOMRect>;
  hands: ReadonlyMap<number, DOMRect>;
  stock: DOMRect | null;
}

export function measurePlaces(): Places {
  const all = (name: string) =>
    new Map([...document.querySelectorAll(`[data-${name}]`)].map((each) => [Number(each.getAttribute(`data-${name}`)), each.getBoundingClientRect()]));
  return { cards: all("card"), hands: all("hand"), stock: findStock()?.getBoundingClientRect() ?? null };
}
