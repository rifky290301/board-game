import { expect } from "bun:test";
import { seededRng } from "../../src/core/rng";
import { cardOf, comboOf, createDeck, RuleError, type Action, type Card, type GameState, type RuleErrorCode, type Suit } from "../../src/jengges";
import { applyAction, createGame } from "../../src/jengges/engine/game";

export const rng = seededRng(1);

const SUIT_LETTERS: Record<string, Suit> = { s: "spade", h: "heart", c: "club", d: "diamond" };
const RANKS: Record<string, number> = { A: 1, J: 11, Q: 12, K: 13 };

/** Reads cards like "3h 10s Ad", with * and ** for the two jokers. */
export function cards(text: string): Card[] {
  return text
    .split(" ")
    .filter(Boolean)
    .map((name) => {
      if (name === "*") return 52;
      if (name === "**") return 53;
      const rank = name.slice(0, -1);
      return cardOf(SUIT_LETTERS[name.at(-1)!]!, RANKS[rank] ?? Number(rank));
    });
}
export const card = (text: string) => cards(text)[0]!;

interface Setup {
  /** The hand of every player. */
  hands: string[];
  /** Combinations on the table, for every player. */
  shown?: string[][];
  pile?: string;
  /** The next cards of the closed pile. */
  next?: string;
  drawn?: boolean;
  take?: number;
  target?: number;
}

/** A game in which player 0 is to move, with these cards instead of the ones that were dealt. */
export function gameWith({ hands, shown = [], pile = "", next = "", drawn = false, take = 4, target = 500 }: Setup): GameState {
  const state = createGame({ playerCount: hands.length, target, handSize: 4, take, rng });
  const players = state.players.map((player, i) => ({
    ...player,
    hand: cards(hands[i]!),
    shown: (shown[i] ?? []).map((combo) => comboOf(cards(combo))!),
  }));
  const used = new Set([...players.flatMap(({ hand, shown }) => [...hand, ...shown.flatMap((combo) => combo.cards)]), ...cards(pile), ...cards(next)]);
  const stock = [...createDeck().filter((each) => !used.has(each)), ...cards(next).reverse()];
  return { ...state, current: 0, starter: 0, players, pile: cards(pile), stock, drawn };
}

export const act = (state: GameState, player: number, action: Action) => applyAction(state, player, action, rng);

/** Every card in the game, wherever it is. */
export const allCards = ({ stock, pile, players, outcome }: GameState): Card[] => [
  ...stock,
  ...pile,
  ...players.flatMap(({ hand, shown }) => [...hand, ...shown.flatMap((combo) => combo.cards)]),
  ...(outcome && outcome.card !== null ? [outcome.card] : []),
];

export function expectError(code: RuleErrorCode, run: () => unknown) {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(RuleError);
    expect((error as RuleError).code).toBe(code);
    return;
  }
  throw new Error(`Expected ${code}`);
}
