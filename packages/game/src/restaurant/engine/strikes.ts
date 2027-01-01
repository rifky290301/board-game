/** What chefs do to each other, and how that can be blocked. */
import type { Rng } from "../../core/rng";
import { REQUISITION_PRICE } from "./table";
import type { Choice, GameState, LogEvent, Strike } from "../types";
import { addChoice, discardCard, discardIngredient, log, payTo, takeOut } from "./state";

type Block = Extract<Choice, { type: "block" }>;
type Details = Pick<Extract<LogEvent, { type: "hit" }>, "ingredient" | "amount">;

/** Strikes at once, unless the target has a card to block it and must decide first. */
export function aim(state: GameState, by: number, target: number, strike: Strike, rng: Rng) {
  ask(state, { type: "block", by, target, strike, saving: false }, rng);
}

/** Lets the chef whose turn it is decide about a block, if they have one. */
function ask(state: GameState, choice: Block, rng: Rng) {
  const holder = state.players[choice.saving ? choice.by : choice.target]!;
  if (holder.cards.includes("block")) addChoice(state, holder, choice);
  else leave(state, choice, rng);
}

/** Without another block, a strike goes on and a blocked strike stays blocked. */
function leave(state: GameState, choice: Block, rng: Rng) {
  if (!choice.saving) land(state, choice, rng);
}

/** The answer to a choice that has just been taken off the list of `player`. */
export function answerBlock(state: GameState, player: number, choice: Block, play: boolean, rng: Rng) {
  if (!play) return leave(state, choice, rng);
  discardCard(state, state.players[player]!, "block");
  log(state, { type: "blocked", player });
  const counter: Block = { ...choice, saving: !choice.saving };
  const holder = state.players[counter.saving ? counter.by : counter.target]!;
  if (holder.cards.includes("block")) addChoice(state, holder, counter);
  else if (choice.saving) land(state, choice, rng);
}

function land(state: GameState, { by, target, strike }: Block, rng: Rng) {
  const details = hit(state, by, target, strike, rng);
  if (details) log(state, { type: "hit", player: by, target, strike: strike.type, ...details });
}

/** Returns null when there was nothing left to do, because things have changed since. */
function hit(state: GameState, by: number, target: number, strike: Strike, rng: Rng): Details | null {
  const me = state.players[by]!;
  const them = state.players[target]!;
  switch (strike.type) {
    case "steal": {
      if (!takeOut(them.pantry, strike.ingredient)) return null;
      me.pantry.push(strike.ingredient);
      return { ingredient: strike.ingredient };
    }
    case "monopoly": {
      const { ingredient } = strike;
      let amount = 0;
      while (takeOut(them.pantry, ingredient)) amount++;
      me.pantry.push(...Array(amount).fill(ingredient));
      return amount > 0 ? { ingredient, amount } : null;
    }
    case "requisition": {
      if (me.money < REQUISITION_PRICE || !takeOut(them.pantry, strike.ingredient)) return null;
      payTo(me, them, REQUISITION_PRICE);
      me.pantry.push(strike.ingredient);
      return { ingredient: strike.ingredient };
    }
    case "spoil": {
      if (!takeOut(them.pantry, strike.ingredient)) return null;
      discardIngredient(state, strike.ingredient);
      return { ingredient: strike.ingredient };
    }
    case "robbery":
      return { amount: payTo(them, me, Math.floor(them.money / 200) * 100) };
    case "taxes":
      return { amount: payTo(them, me, 200) };
    case "toll":
      return { amount: payTo(them, me, strike.amount) };
    case "inspector":
      return { amount: payTo(them, me, them.garbage * 100) };
    case "contamination":
      them.garbage++;
      if (them.pantry.length > 0) addChoice(state, them, { type: "discard" });
      return {};
    case "spiceAudit": {
      const amount = 2 * them.pantry.filter((item) => item === "magicSpice").length;
      them.garbage += amount;
      return amount > 0 ? { amount } : null;
    }
    case "critic":
      them.points = Math.max(0, them.points - 1);
      return {};
    case "pickpocket": {
      const [card] = them.cards.splice(Math.floor(rng() * them.cards.length), 1);
      if (!card) return null;
      me.cards.push(card);
      return {};
    }
    case "closure":
      them.today.closedBy = by;
      return {};
    case "roadblock":
      them.plan = null;
      them.today.roadblocked = true;
      return {};
    case "evict": {
      const { place } = them.today;
      if (!place || place === "supplier" || place !== me.today.place) return null;
      Object.assign(them.today, { place: null, want: null, evictedFrom: place });
      return {};
    }
    case "swap": {
      const mine = me.today;
      const theirs = them.today;
      if (!mine.place || !theirs.place) return null;
      [mine.place, theirs.place] = [theirs.place, mine.place];
      [mine.want, theirs.want] = [theirs.want, mine.want];
      return {};
    }
    case "giveGarbage":
      if (me.garbage === 0) return null;
      me.garbage--;
      them.garbage++;
      return {};
  }
}
