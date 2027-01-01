import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { createDeck, isJoker, rankOf, SET_RANKS, suitOf, valueOf, type Card } from "../engine/cards";
import { Arranger, comboOf, placings, type Combo } from "../engine/combos";
import { seatOf, takeOptions, type Seat, type TakeOption } from "../engine/moves";
import { CLOSING_FACTOR, type Action, type GameView } from "../types";

interface Skill {
  /** Points by which a hand can be misjudged. */
  noise: number;
  /** How many of the top discards this bot looks at. */
  depth: number;
  /** Whether it counts which cards would close the round next turn. */
  ahead: boolean;
}

const SKILLS: Record<BotLevel, Skill> = {
  easy: { noise: 14, depth: 1, ahead: false },
  medium: { noise: 4, depth: 4, ahead: false },
  hard: { noise: 0, depth: 4, ahead: true },
};

/** How many draws are imagined before a hard bot decides between the piles. */
const SAMPLES = 10;
/** How many discards a hard bot thinks through, of the ones that look best at first sight. */
const SHORTLIST = 3;
/** What giving the others a card that fits on their table costs. */
const GIFT_COST = 14;
const JOKER_GIFT_COST = 40;

interface Hand {
  hand: readonly Card[];
  shown: readonly Combo[];
}

/** Picks a legal action from what a human in the same seat would see. */
export function chooseBotAction(view: GameView, level: BotLevel, rng: Rng): Action {
  if (view.phase !== "playing") return { type: "ready" };
  const skill = SKILLS[level];
  const seat = seatOf(view);
  const mind = new Mind(view, skill, rng);
  return view.drawn ? finishTurn(seat, level, mind) : chooseCard(seat, skill, mind);
}

function finishTurn(seat: Seat, level: BotLevel, mind: Mind): Action {
  const closing = new Arranger(seat.hand, seat.shown).closers();
  if (closing.length > 0) {
    // Beginners do not notice that one card closes for more points than another.
    return { type: "close", card: level === "easy" ? closing[0]! : highest(closing, valueOf) };
  }
  return { type: "discard", card: mind.bestDiscard(seat).card };
}

function chooseCard(seat: Seat, { depth }: Skill, mind: Mind): Action {
  const { hand, shown, pile } = seat;
  if (pile.length === 0) return { type: "draw" };
  const hasRun = shown.some(({ kind }) => kind === "run");
  const options = [1, 2, 3, 4].slice(0, depth).flatMap((count) => takeOptions(seat, count));
  // A run that is still hidden may have to go on the table before a set can be taken.
  const runs = hasRun ? [] : placings(hand, []).filter(({ combo, cards }) => combo.kind === "run" && cards.length < hand.length);
  const opened = runs.flatMap(({ cards, combo }) => {
    const rest = { ...seat, hand: hand.filter((card) => !cards.includes(card)), shown: [combo] };
    return [1, 2, 3, 4].slice(0, depth).flatMap((count) =>
      takeOptions(rest, count)
        .filter((option) => option.combo.kind === "set")
        .map((option) => ({ option, rest, show: cards })),
    );
  });

  const choices: { action: Action; value: number }[] = [
    ...options.map((option) => ({
      action: { type: "take", count: option.count, cards: option.cards, onto: option.onto } as const,
      value: mind.bestDiscard(afterTaking(seat, option)).value,
    })),
    ...opened.map(({ option, rest, show }) => ({
      action: { type: "show", cards: show, onto: null } as const,
      value: mind.bestDiscard(afterTaking(rest, option)).value,
    })),
  ];
  if (choices.length === 0) return { type: "draw" };
  const best = highest(choices, ({ value }) => value);
  return best.value > mind.valueOfDrawing(seat) ? best.action : { type: "draw" };
}

function afterTaking({ hand, shown, pile }: Seat, { count, cards, onto, combo }: TakeOption): Hand {
  return {
    hand: [...hand, ...pile.slice(-count)].filter((card) => !cards.includes(card)),
    shown: onto === null ? [...shown, combo] : shown.with(onto, combo),
  };
}

/** Judges hands with what one player knows. */
class Mind {
  /** Cards that nobody has shown yet. */
  private readonly unseen: Card[];
  private readonly rivals: Combo[];

  constructor(
    view: GameView,
    private readonly skill: Skill,
    private readonly rng: Rng,
  ) {
    const seen = new Set([...view.you.hand, ...view.pile, ...view.players.flatMap(({ shown }) => shown.flatMap(({ cards }) => cards))]);
    this.unseen = createDeck().filter((card) => !seen.has(card));
    this.rivals = view.players.flatMap(({ shown }, player) => (player === view.you.index ? [] : shown));
  }

  /** The best card to get rid of, and what the other cards are worth then. */
  bestDiscard({ hand, shown }: Hand): { card: Card; value: number } {
    const closing = new Arranger(hand, shown).closers();
    const options = this.shortlist({ hand, shown }, closing).map((card) => {
      const rest = hand.filter((each) => each !== card);
      let value = this.worth({ hand: rest, shown }) - this.giftCost(card) + this.misjudged();
      if (closing.includes(card)) value += CLOSING_FACTOR * valueOf(card);
      return { card, value };
    });
    return highest(options, ({ value }) => value);
  }

  /** Looking ahead takes long with many cards, so only some of them are worth it. */
  private shortlist({ hand, shown }: Hand, closing: readonly Card[]): readonly Card[] {
    if (!this.skill.ahead || hand.length <= SHORTLIST) return hand;
    const arranger = new Arranger(hand, shown);
    const glance = new Map(
      hand.map((card) => {
        const bonus = closing.includes(card) ? CLOSING_FACTOR * valueOf(card) : 0;
        return [card, arranger.score(card) + this.promise(hand.filter((each) => each !== card)) - this.giftCost(card) + bonus];
      }),
    );
    return hand.toSorted((a, b) => glance.get(b)! - glance.get(a)!).slice(0, SHORTLIST);
  }

  /** What to expect from the closed pile. */
  valueOfDrawing({ hand, shown }: Hand): number {
    const size = this.skill.ahead ? SAMPLES : SAMPLES / 2;
    const draws = Array.from({ length: size }, () => this.unseen[Math.floor(this.rng() * this.unseen.length)]!);
    return average(draws, (card) => this.bestDiscard({ hand: [...hand, card], shown }).value);
  }

  private misjudged(): number {
    return (this.rng() - 0.5) * 2 * this.skill.noise;
  }

  private giftCost(card: Card): number {
    if (isJoker(card)) return JOKER_GIFT_COST;
    if (!this.skill.ahead) return 0;
    return this.rivals.some(({ cards }) => comboOf([...cards, card])) ? GIFT_COST : 0;
  }

  /** Points now, and what the next card can bring. */
  private worth({ hand, shown }: Hand): number {
    const now = new Arranger(hand, shown).score();
    if (!this.skill.ahead) return now + this.promise(hand);
    return average(this.unseen, (card) => {
      const arranger = new Arranger([...hand, card], shown);
      const closing = arranger.closers();
      if (closing.length > 0) {
        const last = highest(closing, valueOf);
        return arranger.score(last) + CLOSING_FACTOR * valueOf(last);
      }
      // Whatever does not help is discarded again.
      return Math.max(now, arranger.score());
    }) + this.promise(hand);
  }

  /** Cards that only miss one more card. */
  private promise(hand: readonly Card[]): number {
    let value = 0;
    hand.forEach((a, i) => {
      for (const b of hand.slice(i + 1)) value += link(a, b);
    });
    return value;
  }
}

/** How well two cards go together. */
function link(a: Card, b: Card): number {
  if (isJoker(a) || isJoker(b)) return 6;
  const [low, high] = [rankOf(a), rankOf(b)].sort((x, y) => x - y) as [number, number];
  if (low === high) return SET_RANKS.includes(low) ? 5 : 0;
  if (suitOf(a) !== suitOf(b)) return 0;
  const distance = low === 1 ? Math.min(high - low, 14 - high) : high - low;
  return distance === 1 ? 5 : distance === 2 ? 3 : 0;
}

const average = <T>(items: readonly T[], valueOfItem: (item: T) => number) =>
  items.length === 0 ? 0 : items.reduce((sum, item) => sum + valueOfItem(item), 0) / items.length;

function highest<T>(items: readonly T[], valueOfItem: (item: T) => number): T {
  let top: T = items[0]!;
  let value = -Infinity;
  for (const item of items) {
    const next = valueOfItem(item);
    if (next <= value) continue;
    value = next;
    top = item;
  }
  return top;
}
