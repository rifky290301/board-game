import { ACE, HIGH_ACE, isJoker, rankOf, SET_RANKS, suitOf, SUITS, totalValue, valueOf, type Card } from "./cards";

/** Cards of one suit in a row, or the same picture or ace in several suits. */
export interface Combo {
  kind: "run" | "set";
  /** In the order in which they lie on the table, with jokers in the places they fill. */
  cards: Card[];
}

const MIN_SIZE = 3;
const MAX_RUN = 13;
/** One of every suit: a joker replaces a card that exists. */
const MAX_SET = 4;

/** Reads these cards as one combination, or gives null when they are not. */
export function comboOf(cards: readonly Card[]): Combo | null {
  if (cards.length < MIN_SIZE) return null;
  const jokers = cards.filter(isJoker);
  const naturals = cards.filter((card) => !isJoker(card));
  return readRun(naturals, jokers) ?? readSet(naturals, jokers);
}

function readRun(naturals: Card[], jokers: Card[]): Combo | null {
  const size = naturals.length + jokers.length;
  const first = naturals[0];
  if (first === undefined || size > MAX_RUN) return null;
  if (naturals.some((card) => suitOf(card) !== suitOf(first))) return null;
  for (const aceRank of [ACE, HIGH_ACE]) {
    const places = new Map(naturals.map((card) => [rankOf(card) === ACE ? aceRank : rankOf(card), card]));
    let low = Math.min(...places.keys());
    let high = Math.max(...places.keys());
    if (high - low >= size) continue;
    // Jokers that are not needed in between go at the end, and at the start once that is full.
    const highest = low === ACE ? HIGH_ACE - 1 : HIGH_ACE;
    high = Math.min(highest, low + size - 1);
    low = high - size + 1;
    const spare = [...jokers];
    return { kind: "run", cards: Array.from({ length: size }, (_, i) => places.get(low + i) ?? spare.shift()!) };
  }
  return null;
}

function readSet(naturals: Card[], jokers: Card[]): Combo | null {
  const rank = rankOf(naturals[0]!);
  const size = naturals.length + jokers.length;
  if (size > MAX_SET || !SET_RANKS.includes(rank) || naturals.some((card) => rankOf(card) !== rank)) return null;
  return { kind: "set", cards: [...naturals].sort((a, b) => a - b).concat(jokers) };
}

/** Some cards that belong together, as a bit for each card. */
interface Group {
  mask: number;
  value: number;
  /** The combination on the table that they are added to, or null for a new one. */
  onto: number | null;
}

/** Every way to make a combination with these cards, which can be on the table already. */
function findGroups(cards: readonly Card[], shown: readonly Combo[]): Group[] {
  const groups: Group[] = [];
  const add = (mask: number, onto: number | null) => {
    groups.push({ mask, onto, value: totalValue(pick(cards, mask)) });
  };
  const jokers = bitsOf(cards, isJoker);
  /** No joker, either of them, or both. */
  const jokerSets = subsets(jokers);

  const runs = new Set<number>();
  for (const suit of SUITS) {
    const at = (rank: number) => bitsOf(cards, (card) => !isJoker(card) && suitOf(card) === suit && rankOf(card) === rank)[0] ?? 0;
    const bits = Array.from({ length: HIGH_ACE + 1 }, (_, rank) => (rank === 0 ? 0 : at(rank === HIGH_ACE ? ACE : rank)));
    for (let low = ACE; low <= HIGH_ACE - MIN_SIZE + 1; low++) extendRun(low, low, 0, 0);

    /** Fills the places from `low` on, each with its own card or with a joker. */
    function extendRun(low: number, rank: number, mask: number, used: number) {
      const size = rank - low;
      if (size >= MIN_SIZE && mask !== 0) {
        for (const set of jokerSets) if (countBits(set) === used) runs.add(mask | set);
      }
      if (rank > HIGH_ACE || size === MAX_RUN) return;
      if (bits[rank]) extendRun(low, rank + 1, mask | bits[rank], used);
      if (used < jokers.length) extendRun(low, rank + 1, mask, used + 1);
    }
  }
  for (const mask of runs) add(mask, null);

  for (const rank of SET_RANKS) {
    const same = bitsOf(cards, (card) => !isJoker(card) && rankOf(card) === rank);
    for (const naturals of subsets(same)) {
      if (naturals === 0) continue;
      for (const set of jokerSets) {
        const size = countBits(naturals) + countBits(set);
        if (size >= MIN_SIZE && size <= MAX_SET && !runs.has(naturals | set)) add(naturals | set, null);
      }
    }
  }

  shown.forEach((combo, onto) => {
    // Whatever fits can also be added one card at a time.
    const found = new Set<number>([0]);
    for (const mask of found) {
      cards.forEach((_, i) => {
        const more = mask | (1 << i);
        if (!found.has(more) && comboOf([...combo.cards, ...pick(cards, more)])) found.add(more);
      });
    }
    for (const mask of found) if (mask !== 0) add(mask, onto);
  });
  return groups;
}

export interface Arrangement {
  /** All combinations, those on the table first. */
  combos: Combo[];
  left: Card[];
  plus: number;
  minus: number;
}

/** Works out how cards fit together best. */
export class Arranger {
  private readonly groupsAt: Group[][];
  private readonly memo = new Map<number, { value: number; group: Group | null }>();

  constructor(
    private readonly cards: readonly Card[],
    private readonly shown: readonly Combo[],
  ) {
    this.groupsAt = cards.map(() => []);
    for (const group of findGroups(cards, shown)) this.groupsAt[lowestBit(group.mask)]!.push(group);
  }

  /** The most valuable way to divide these cards. `used` has a bit for each extended combination. */
  private best(rest: number, used: number): { value: number; group: Group | null } {
    if (rest === 0) return { value: 0, group: null };
    const key = rest + used * 2 ** this.cards.length;
    const known = this.memo.get(key);
    if (known) return known;
    const first = lowestBit(rest);
    // Either the first card stays out, or it is in one of its groups.
    let result = { value: this.best(rest & ~(1 << first), used).value, group: null as Group | null };
    for (const group of this.groupsAt[first]!) {
      if ((group.mask & rest) !== group.mask) continue;
      const slot = group.onto === null ? 0 : 1 << group.onto;
      if (used & slot) continue;
      const value = group.value + this.best(rest & ~group.mask, used | slot).value;
      if (value > result.value) result = { value, group };
    }
    this.memo.set(key, result);
    return result;
  }

  private get all(): number {
    return 2 ** this.cards.length - 1;
  }

  /** Points for combinations minus points for the other cards, without this card. */
  score(without: Card | null = null): number {
    const plus = this.best(this.maskWithout(without), 0).value;
    const loose = totalValue(this.cards) - (without === null ? 0 : valueOf(without));
    return this.shown.reduce((sum, { cards }) => sum + totalValue(cards), 2 * plus - loose);
  }

  private maskWithout(card: Card | null): number {
    return card === null ? this.all : this.all & ~(1 << this.cards.indexOf(card));
  }

  arrange(without: Card | null = null): Arrangement {
    const extra = this.shown.map((): Card[] => []);
    const fresh: Combo[] = [];
    const left: Card[] = [];
    let rest = this.maskWithout(without);
    let used = 0;
    while (rest !== 0) {
      const { group } = this.best(rest, used);
      if (!group) {
        const first = lowestBit(rest);
        left.push(this.cards[first]!);
        rest &= ~(1 << first);
        continue;
      }
      const cards = pick(this.cards, group.mask);
      if (group.onto === null) fresh.push(comboOf(cards)!);
      else {
        extra[group.onto] = cards;
        used |= 1 << group.onto;
      }
      rest &= ~group.mask;
    }
    const combos = this.shown.map(({ cards }, i) => comboOf([...cards, ...extra[i]!])!).concat(fresh);
    const plus = combos.reduce((sum, { cards }) => sum + totalValue(cards), 0);
    return { combos, left, plus, minus: totalValue(left) };
  }

  /** The cards that can close the round: everything else is in a combination. */
  closers(): Card[] {
    const total = totalValue(this.cards);
    return this.cards.filter((card) => this.best(this.maskWithout(card), 0).value === total - valueOf(card));
  }
}

export interface Placing {
  cards: Card[];
  onto: number | null;
  combo: Combo;
}

/** Every way to put some of these cards on the table. */
export function placings(cards: readonly Card[], shown: readonly Combo[]): Placing[] {
  return findGroups(cards, shown).map(({ mask, onto }) => {
    const placed = pick(cards, mask);
    return { cards: placed, onto, combo: comboOf(onto === null ? placed : [...shown[onto]!.cards, ...placed])! };
  });
}

const pick = (cards: readonly Card[], mask: number) => cards.filter((_, i) => mask & (1 << i));
const bitsOf = (cards: readonly Card[], test: (card: Card) => boolean) =>
  cards.flatMap((card, i) => (test(card) ? [1 << i] : []));
const lowestBit = (mask: number) => 31 - Math.clz32(mask & -mask);

function subsets(bits: readonly number[]): number[] {
  return bits.reduce((sets, bit) => [...sets, ...sets.map((set) => set | bit)], [0]);
}

function countBits(mask: number): number {
  let count = 0;
  for (let rest = mask; rest !== 0; rest &= rest - 1) count++;
  return count;
}
