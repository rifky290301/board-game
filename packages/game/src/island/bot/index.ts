import type { BotLevel } from "../../core/game";
import type { Rng } from "../../core/rng";
import { BONUS_FROM, suggestHelp } from "../cards";
import { covers, goods, minus, missing, total } from "../goods";
import { mapOf } from "../map";
import { canAfford, marketRate, pointsOf, victimsAt } from "../rules";
import { DEALS_PER_TURN, RESOURCES, WINNING_POINTS, type Action, type GameView, type Goods, type Resource } from "../types";
import { chooseCard } from "./cards";
import { incomeOf, makePlans, type Plan } from "./plan";
import { chooseSettlement, tileWorth } from "./places";

/** How many deals a bot proposes per turn. More would keep people busy with answering. */
const PROPOSALS: Record<BotLevel, number> = { easy: 0, medium: 1, hard: 2 };
/** From how many points on a bot no longer helps someone. */
const TOO_CLOSE: Record<BotLevel, number> = {
  easy: WINNING_POINTS,
  medium: WINNING_POINTS - 1,
  hard: WINNING_POINTS - 2,
};
/** A bot only asks for the last few goods that it needs, and not again soon after a refusal. */
const MOST_MISSING = 2;
const REMEMBERED_EVENTS = 20;
/** How often an easy bot does not look for something to build. */
const DOZE = 0.3;

export function chooseBotAction(view: GameView, level: BotLevel, rng: Rng): Action {
  switch (view.phase) {
    case "settle":
      return { type: "settle", ...chooseSettlement(view, level, rng) };
    case "roll":
      return { type: "roll" };
    case "drop":
      return { type: "drop", goods: chooseDrop(view, level, rng) };
    case "boars":
      return chooseRaid(view, level, rng);
  }
  const { deal, current, you } = view;
  if (!deal) return chooseTrade(view, level, rng);
  return current === you.index
    ? { type: "closeDeal", dealId: deal.id, partner: choosePartner(view, level) }
    : { type: "answer", dealId: deal.id, agree: isGoodDeal(view, level, rng) };
}

function bestPlan(view: GameView, level: BotLevel, rng: Rng): Plan | undefined {
  return makePlans(view, level, rng)[0];
}

/** The points of a player, also counting what a deal with them would bring right now. */
function pointsWithDeal(view: GameView, player: number): number {
  const { bonuses, dealsMade, dealCounted, current } = view;
  const holder = bonuses.market;
  const made = dealsMade[player]! + 1;
  const wins =
    player === current && !dealCounted && holder !== player && made >= BONUS_FROM && (holder === null || made > dealsMade[holder]!);
  return pointsOf(view, player) + (wins ? 1 : 0);
}

function chooseDrop(view: GameView, level: BotLevel, rng: Rng): Goods {
  const { index, hand } = view.you;
  const price = bestPlan(view, level, rng)?.price ?? goods();
  const left = { ...hand };
  const dropped = goods();
  for (let count = view.toDrop[index]!; count > 0; count--) {
    // First whatever is furthest above what the plan needs.
    const resource = RESOURCES.filter((each) => left[each] > 0).reduce((a, b) =>
      left[b] - price[b] > left[a] - price[a] ? b : a,
    );
    left[resource]--;
    dropped[resource]++;
  }
  return dropped;
}

function chooseRaid(view: GameView, level: BotLevel, rng: Rng): Action {
  const { you, buildings, handSizes, boars, placed } = view;
  const threat = handSizes.map((_, player) => (player === you.index ? 0 : 1 + pointsOf(view, player)));
  let best = { tile: -1, victim: null as number | null, score: -Infinity };
  for (const { id, spots } of mapOf(view).tiles) {
    if (id === boars) continue;
    let score = level === "easy" ? rng() * 40 : rng();
    for (const spot of spots) {
      const building = buildings[spot];
      if (!building) continue;
      const loss = tileWorth(view, id) * (building.town ? 2 : 1);
      score += building.player === you.index ? -8 * loss : loss * threat[building.player]!;
    }
    const victims = victimsAt(view, id, you.index, handSizes).sort((a, b) => threat[b]! - threat[a]!);
    const victim = victims.find((player) => !placed[player]!.includes("nightWatch")) ?? victims[0] ?? null;
    if (victim !== null && !placed[victim]!.includes("nightWatch")) score += 5;
    if (score > best.score) best = { tile: id, victim, score };
  }
  return { type: "moveBoars", tile: best.tile, victim: best.victim };
}

function chooseTrade(view: GameView, level: BotLevel, rng: Rng): Action {
  const { hand } = view.you;
  const priceOf = (step: Goods) => (view.helping ? minus(step, suggestHelp(hand, step)) : step);
  if (level === "easy" && rng() < DOZE) return { type: "endTurn" };
  const plans = makePlans(view, level, rng);
  const [plan] = plans;
  if (!plan) return { type: "endTurn" };

  const short = total(missing(hand, plan.price));
  // Something else is fine as long as it does not delay the best plan.
  const next = plans.find(
    (each) => canAfford(hand, each.piece, view.helping) &&
      (each === plan || total(missing(minus(hand, priceOf(each.step)), plan.price)) === short),
  );
  if (next) return { type: "build", piece: next.piece, at: next.at };

  return chooseCard(view, level, plan, rng) ?? atMarket(view, { ...plan, step: priceOf(plan.step) }) ?? propose(view, plan, level, rng) ?? { type: "endTurn" };
}

/** Goods that this plan has no use for. */
function spare(hand: Goods, price: Goods): Goods {
  return missing(price, hand);
}

function atMarket(view: GameView, { step }: Plan): Action | null {
  const { index, hand } = view.you;
  const need = missing(hand, step);
  const extra = spare(hand, step);
  const rate = (resource: Resource) => marketRate(view, index, resource);
  const sales = RESOURCES.reduce((sum, resource) => sum + Math.floor(extra[resource] / rate(resource)), 0);
  const take = RESOURCES.find((resource) => need[resource] > 0);
  if (!take || sales === 0) return null;
  // Only when it is enough to build, or when the hand gets too full to keep waiting.
  if (sales < total(need) && total(hand) <= 7) return null;
  const give = RESOURCES.filter((resource) => extra[resource] >= rate(resource)).reduce((a, b) =>
    extra[b] / rate(b) > extra[a] / rate(a) ? b : a,
  );
  return { type: "market", give, take };
}

function propose(view: GameView, { step, price }: Plan, level: BotLevel, rng: Rng): Action | null {
  const { you, dealsLeft, handSizes } = view;
  const made = DEALS_PER_TURN - dealsLeft;
  if (made >= PROPOSALS[level]) return null;
  if (handSizes.every((size, player) => player === you.index || size === 0)) return null;
  const need = missing(you.hand, step);
  if (total(need) > MOST_MISSING) return null;
  const refused = new Set(
    view.log.slice(-REMEMBERED_EVENTS).flatMap((event) =>
      event.type === "noDeal" && event.player === you.index ? RESOURCES.filter((each) => event.take[each] > 0) : [],
    ),
  );
  const extra = spare(you.hand, price);
  const income = incomeOf(view, you.index);
  const wanted = RESOURCES.filter((resource) => need[resource] > 0 && !refused.has(resource)).sort((a, b) => income[a] - income[b]);
  const offered = RESOURCES.filter((resource) => extra[resource] > 0).sort((a, b) => extra[b] - extra[a]);
  const give = offered[0];
  const take = wanted[Math.floor(rng() * Math.min(2, wanted.length))];
  if (!give || !take) return null;
  // With something on top when there is plenty.
  const count = extra[give] > 3 ? 2 : 1;
  return { type: "propose", give: goods({ [give]: count }), take: goods({ [take]: 1 }) };
}

function isGoodDeal(view: GameView, level: BotLevel, rng: Rng): boolean {
  const { you, deal, current } = view;
  const { give: gain, take: loss } = deal!;
  if (!covers(you.hand, loss) || pointsWithDeal(view, current) >= TOO_CLOSE[level]) return false;
  const price = bestPlan(view, level, rng)?.price ?? goods();
  const after = minus(you.hand, loss);
  for (const resource of RESOURCES) after[resource] += gain[resource];
  const closer = total(missing(you.hand, price)) - total(missing(after, price));
  const more = total(gain) - total(loss);
  return closer > 0 || (closer === 0 && more > 0);
}

function choosePartner(view: GameView, level: BotLevel): number | null {
  const partners = view.deal!.answers.flatMap((agree, player) => (agree ? [player] : []));
  return (
    partners
      .filter((player) => pointsOf(view, player) < TOO_CLOSE[level])
      .sort((a, b) => pointsOf(view, a) - pointsOf(view, b))[0] ?? null
  );
}
