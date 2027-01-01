import type { Rng } from "../../core/rng";
import { marketOf, type Ingredient, type Market } from "../data/ingredients";
import type { Upgrade } from "../data/restaurants";
import type { GameState, PowerUse } from "../types";
import { RuleError } from "./error";
import {
  charge,
  discardIngredient,
  draw,
  log,
  otherPlayer,
  payTo,
  removeGarbage,
  takeFromDisplay,
  takeFromShelf,
  takeOut,
} from "./state";
import { aim } from "./strikes";
import {
  canVisit,
  cardPrice,
  COFFEE_PRICE,
  DUMP_PRICE,
  hasPerk,
  hasRats,
  heldFor,
  ingredientPrice,
  isDisplayBlocked,
  isSpare,
  powerTargets,
  RATS_PRICE,
  REOPEN_PRICE,
  SWAP_PRICE,
  upgradePrice,
} from "./table";

const DUMP_ANYWHERE_PRICE = 200;

// ---------------------------------------------------------------- markets

export function buyFromDisplay(state: GameState, player: number, market: Market, slot: number) {
  requireMarket(state, player, market);
  if (isDisplayBlocked(state, player, market)) throw new RuleError("marketBlocked");
  if (!state.markets[market].display[slot]) throw new RuleError("soldOut");
  if (heldFor(state, player, market, slot) !== null) throw new RuleError("reserved");
  const price = ingredientPrice(state, player, market, false);
  charge(state.players[player]!, price);
  receive(state, player, takeFromDisplay(state, market, slot), price, false);
}

export function buyFromShelf(state: GameState, player: number, market: Market) {
  requireMarket(state, player, market);
  const item = takeFromShelf(state, market);
  const price = ingredientPrice(state, player, market, true);
  charge(state.players[player]!, price);
  receive(state, player, item, price, true);
}

function requireMarket(state: GameState, player: number, market: Market) {
  if (!canVisit(state, player, market)) throw new RuleError("notThere");
  if (hasRats(state, player, market)) throw new RuleError("marketBlocked");
}

/** Puts something that was paid for in the pantry. */
export function receive(state: GameState, player: number, item: Ingredient, price: number, shelf: boolean) {
  const me = state.players[player]!;
  me.pantry.push(item);
  log(state, { type: "buy", player, ingredient: item, price, shelf });

  const { draw: rest } = state.markets.meat;
  if (me.chef === "butcher" && marketOf(item) === "meat" && !me.today.gotFreeMeat && rest.length > 0) {
    me.today.gotFreeMeat = true;
    const extra = takeFromShelf(state, "meat");
    me.pantry.push(extra);
    log(state, { type: "buy", player, ingredient: extra, price: 0, shelf: true });
  }
}

export function payRats(state: GameState, player: number, market: Market, amount: number) {
  const rats = state.rats[market];
  if (!rats || rats.owner === player) throw new RuleError("invalidPlace");
  // They stay for at least one day.
  if (rats.day === state.day) throw new RuleError("marketBlocked");
  const due = Math.min(amount, RATS_PRICE - rats.paid);
  charge(state.players[player]!, due);
  rats.paid += due;
  log(state, { type: "payRats", player, market, amount: due });
  if (rats.paid >= RATS_PRICE) delete state.rats[market];
}

// ---------------------------------------------------------------- supplier

function requireSupplier(state: GameState, player: number) {
  if (state.players[player]!.today.place !== "supplier") throw new RuleError("notThere");
}

export function buyCard(state: GameState, player: number, rng: Rng) {
  requireSupplier(state, player);
  sellCard(state, player, rng);
}

function sellCard(state: GameState, player: number, rng: Rng) {
  const me = state.players[player]!;
  charge(me, cardPrice(state, player));
  const cards = draw(state.cards, 1, rng);
  if (cards.length === 0) throw new RuleError("noCards");
  me.cards.push(...cards);
  log(state, { type: "buyCard", player });
}

export function buyUpgrade(state: GameState, player: number, upgrade: Upgrade) {
  requireSupplier(state, player);
  const me = state.players[player]!;
  if (me.upgrades.includes(upgrade)) throw new RuleError("ownsUpgrade");
  charge(me, upgradePrice(state, player, upgrade));
  me.upgrades.push(upgrade);
  log(state, { type: "upgrade", player, upgrade });
}

export function sellCoffee(state: GameState, player: number) {
  requireSupplier(state, player);
  const me = state.players[player]!;
  if (!takeOut(me.pantry, "luwakCoffee")) throw new RuleError("nothingToGain");
  discardIngredient(state, "luwakCoffee");
  me.money += COFFEE_PRICE;
  log(state, { type: "sellCoffee", player });
}

export function dumpGarbage(state: GameState, player: number, count: number) {
  const me = state.players[player]!;
  const here = me.today.place === "supplier";
  if (!here && !hasPerk(me, "dumpAnywhere")) throw new RuleError("notThere");
  if (count < 1 || count > me.garbage) throw new RuleError("nothingToGain");
  charge(me, count * (here ? DUMP_PRICE : DUMP_ANYWHERE_PRICE));
  removeGarbage(me, count);
  log(state, { type: "dump", player, count });
}

// ---------------------------------------------------------------- powers

export function reopen(state: GameState, player: number) {
  const me = state.players[player]!;
  const by = me.today.closedBy;
  if (by === null) throw new RuleError("nothingToGain");
  if (me.money < REOPEN_PRICE) throw new RuleError("notEnoughMoney");
  payTo(me, state.players[by]!, REOPEN_PRICE);
  me.today.closedBy = null;
  log(state, { type: "reopen", player });
}

export function usePower(state: GameState, player: number, use: PowerUse, rng: Rng) {
  const me = state.players[player]!;
  if (me.chef !== use.power || me.today.powerUsed) throw new RuleError("noPower");

  switch (use.power) {
    case "evict":
    case "swap":
    case "giveGarbage":
    case "requisition": {
      otherPlayer(state, player, use.target);
      if (!powerTargets(state, player).includes(use.target)) throw new RuleError("invalidTarget");
      startPower(state, player);
      if (use.power === "swap") charge(me, SWAP_PRICE);
      if (use.power === "requisition") {
        const owner = state.players[use.target]!;
        const { ingredient } = use;
        if (!owner.pantry.includes(ingredient) || !isSpare(owner, ingredient)) {
          throw new RuleError("invalidTarget");
        }
        aim(state, player, use.target, { type: "requisition", ingredient }, rng);
        break;
      }
      me.lastTarget = { player: use.target, day: state.day };
      aim(state, player, use.target, { type: use.power }, rng);
      break;
    }
    case "shelfAnywhere": {
      const { market } = use;
      if (state.phase !== "shop") throw new RuleError("wrongPhase");
      if (market === "mystery") throw new RuleError("invalidPlace");
      if (hasRats(state, player, market)) throw new RuleError("marketBlocked");
      startPower(state, player);
      const item = takeFromShelf(state, market);
      const price = ingredientPrice(state, player, market, true);
      charge(me, price);
      receive(state, player, item, price, true);
      break;
    }
    case "blackMarket":
      if (state.phase !== "shop") throw new RuleError("wrongPhase");
      startPower(state, player);
      sellCard(state, player, rng);
      break;
  }
}

function startPower(state: GameState, player: number) {
  const me = state.players[player]!;
  me.today.powerUsed = true;
  log(state, { type: "power", player, power: me.chef! });
}
