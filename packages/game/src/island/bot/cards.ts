import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { CARD_PRICES, HELP, isPlaced, MOST_CARDS, rainTiles, yieldOf } from "../cards";
import { covers, minus, missing, plus, total } from "../goods";
import { mapOf } from "../map";
import { marketRate } from "../rules";
import { RESOURCES, type Action, type Card, type GameView, type Goods, type Resource } from "../types";
import type { Plan } from "./plan";
import { tileWorth } from "./places";

/** How often a bot thinks of its cards at all. */
const ATTENTION: Record<BotLevel, number> = { easy: 0, medium: 0.6, hard: 1 };
/** From how many goods on a bot protects what it has. */
const WORTH_A_BARN = 7;
const WORTH_A_WATCH = 5;
/** How many chances out of 36 the boars have to cost before it is worth a card. */
const BLOCKED = 3;

/** Plays or buys a card when that helps with the plan. */
export function chooseCard(view: GameView, level: BotLevel, plan: Plan, rng: Rng): Action | null {
  if (rng() >= ATTENTION[level]) return null;
  const { you, cards, placed, openCards, cardPlayed } = view;
  const { index, hand } = you;
  if (!cardPlayed) {
    for (const card of cards[index]!) {
      const action = playNow(view, card, hand, plan);
      if (action) return action;
    }
  }
  const short = total(missing(hand, plan.price));
  const buy = openCards.find((card) => {
    if (!covers(hand, CARD_PRICES[card])) return false;
    const after = minus(hand, CARD_PRICES[card]);
    const delays = total(missing(after, plan.price)) > short;
    if (isPlaced(card)) {
      const enough = total(hand) >= (card === "barn" ? WORTH_A_BARN : WORTH_A_WATCH);
      return enough && !delays && !placed[index]!.includes(card);
    }
    if (cardPlayed || cards[index]!.length >= MOST_CARDS) return false;
    if (card === "boarTamer" && delays) return false;
    return playNow(view, card, after, plan, short) !== null;
  });
  return buy ? { type: "buyCard", card: buy } : null;
}

/** How to play this card now, or null when it is better to wait. */
function playNow(view: GameView, card: Card, hand: Goods, plan: Plan, short = total(missing(hand, plan.price))): Action | null {
  const { index } = view.you;
  const need = total(missing(hand, plan.step));
  const play = (tile: number | null = null): Action => ({ type: "playCard", card, tile });
  switch (card) {
    case "teamwork":
      return !view.helping && need > 0 && need <= HELP ? play() : null;
    case "eastWind": {
      if (view.wind || need === 0) return null;
      const extra = missing(plan.step, hand);
      const sales = (rate: (resource: Resource) => number) =>
        RESOURCES.reduce((sum, resource) => sum + Math.floor(extra[resource] / rate(resource)), 0);
      return sales(() => 2) >= need && sales((resource) => marketRate(view, index, resource)) < need ? play() : null;
    }
    case "boarTamer": {
      const { boars, land, buildings } = view;
      if (land.terrain[boars] === "volcano") return null;
      const own = mapOf(view).tiles[boars]!.spots.reduce((sum, spot) => {
        const building = buildings[spot];
        return building?.player === index ? sum + (building.town ? 2 : 1) : sum;
      }, 0);
      return own * tileWorth(view, boars) >= BLOCKED ? play() : null;
    }
    case "rains": {
      const options = rainTiles(view, index).map((tile) => {
        const harvest = yieldOf(view, tile);
        const closer = short - total(missing(plus(hand, harvest[index]!), plan.price));
        const others = harvest.reduce((sum, goods, i) => (i === index ? sum : sum + total(goods)), 0);
        return { tile, closer, score: 3 * closer + total(harvest[index]!) - others };
      });
      const best = options.reduce((a, b) => (b.score > a.score ? b : a), options[0]!);
      return best && best.closer > 0 && best.score > 1 ? play(best.tile) : null;
    }
    default:
      return null;
  }
}
