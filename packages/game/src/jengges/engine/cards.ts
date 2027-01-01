/** 0 to 51 are the suits after each other, from ace to king. 52 and 53 are the jokers. */
export type Card = number;

export const SUITS = ["spade", "heart", "club", "diamond"] as const;
export type Suit = (typeof SUITS)[number];

export const CARD_COUNT = 54;
const SUIT_SIZE = 13;
const FIRST_JOKER = SUITS.length * SUIT_SIZE;
export const ACE = 1;
/** An ace also follows the king. */
export const HIGH_ACE = 14;
/** Jack, queen, king and ace: only these make a set. */
export const SET_RANKS: readonly number[] = [ACE, 11, 12, 13];

export const isJoker = (card: Card) => card >= FIRST_JOKER;
export const suitOf = (card: Card): Suit => SUITS[Math.floor(card / SUIT_SIZE)]!;
/** From 1 for an ace to 13 for a king. */
export const rankOf = (card: Card) => (card % SUIT_SIZE) + 1;
export const cardOf = (suit: Suit, rank: number): Card => SUITS.indexOf(suit) * SUIT_SIZE + rank - 1;
export const createDeck = (): Card[] => Array.from({ length: CARD_COUNT }, (_, card) => card);

export function valueOf(card: Card): number {
  if (isJoker(card)) return 25;
  const rank = rankOf(card);
  return rank === ACE ? 15 : Math.min(rank, 10);
}

export const totalValue = (cards: readonly Card[]) => cards.reduce((sum, card) => sum + valueOf(card), 0);
