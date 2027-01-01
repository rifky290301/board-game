import {
  Arranger,
  isJoker,
  rankOf,
  SUITS,
  suitOf,
  type Card,
  type GameView,
  type LogEntry,
} from "@kj/game/jengges";

export const isYourTurn = (game: GameView) => game.phase === "playing" && game.current === game.you.index;
/** Whether the others wait for you, also to go on to the next round. */
export const isWaitingForYou = (game: GameView) =>
  isYourTurn(game) || (game.phase === "scoring" && !game.ready[game.you.index]);

/** With a real minus sign, which is as wide as a plus. */
export const plain = (points: number) => (points < 0 ? `−${-points}` : `${points}`);
export const signed = (points: number) => (points < 0 ? plain(points) : `+${points}`);

const order = (card: Card) => (isJoker(card) ? 999 : SUITS.indexOf(suitOf(card)) * 20 + rankOf(card));

export interface HandGroup {
  combination: boolean;
  cards: Card[];
}

/** Your cards with what already fits together first, so that nobody has to sort them. */
export function groupHand(hand: readonly Card[]): HandGroup[] {
  const { combos, left } = new Arranger(hand, []).arrange();
  const groups = combos.map(({ cards }) => ({ combination: true, cards }));
  return left.length > 0 ? [...groups, { combination: false, cards: left.toSorted((a, b) => order(a) - order(b)) }] : groups;
}

type CardEvent = Extract<LogEntry, { type: "draw" | "take" }>;

/** The cards that came into your hand in this turn. */
export function newCards(game: GameView): Card[] {
  if (!isYourTurn(game) || !game.drawn) return [];
  const event = game.log.findLast((each): each is CardEvent => each.type === "draw" || each.type === "take");
  if (!event) return [];
  const { hand } = game.you;
  return event.type === "draw" ? hand.slice(-1) : event.cards.filter((card) => hand.includes(card));
}
