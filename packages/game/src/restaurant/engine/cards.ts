import type { Rng } from "../../core/rng";
import { EARLY_CARDS } from "../data/cards";
import { INGREDIENTS, marketOf } from "../data/ingredients";
import type { CardPlay, GameState, Strike } from "../types";
import { RuleError } from "./error";
import { addChoice, discardCard, log, otherPlayer, removeGarbage, takeFromDisplay } from "./state";
import { aim } from "./strikes";

export const JACKPOT = 800;
/** How many chefs a card can be aimed at, for cards that are not aimed at one or at any number. */
const MAX_TARGETS = { inspector: 2, closure: 2, contamination: Infinity, roadblock: Infinity };

export function playCard(state: GameState, player: number, play: CardPlay, rng: Rng) {
  const me = state.players[player]!;
  if (state.phase !== "plan" && (state.phase !== "shop" || EARLY_CARDS.includes(play.card))) {
    throw new RuleError("wrongPhase");
  }
  if (me.today.cardPlayed) throw new RuleError("oneCardPerDay");
  discardCard(state, me, play.card);
  me.today.cardPlayed = true;
  log(state, { type: "card", player, card: play.card });

  const everyoneElse = state.players.flatMap((_, i) => (i === player ? [] : [i]));
  const strike = (targets: number[], what: Strike) => {
    for (const target of targets) aim(state, player, target, what, rng);
  };

  switch (play.card) {
    case "steal": {
      const { pantry } = otherPlayer(state, player, play.target);
      if (!pantry.includes(play.ingredient)) throw new RuleError("invalidTarget");
      strike([play.target], { type: "steal", ingredient: play.ingredient });
      break;
    }
    case "robbery":
    case "critic":
    case "pickpocket": {
      const target = otherPlayer(state, player, play.target);
      if (play.card === "pickpocket" && target.cards.length === 0) throw new RuleError("invalidTarget");
      strike([play.target], { type: play.card });
      break;
    }
    case "contamination":
    case "roadblock":
    case "inspector":
    case "closure": {
      const { targets } = play;
      for (const target of targets) otherPlayer(state, player, target);
      const different = new Set(targets).size === targets.length;
      if (!different || targets.length === 0 || targets.length > MAX_TARGETS[play.card]) {
        throw new RuleError("invalidTarget");
      }
      strike(targets, { type: play.card });
      break;
    }
    case "monopoly": {
      const { ingredient } = play;
      if (!INGREDIENTS.includes(ingredient) || marketOf(ingredient) === "mystery") {
        throw new RuleError("invalidTarget");
      }
      const owners = everyoneElse.filter((i) => state.players[i]!.pantry.includes(ingredient));
      strike(owners, { type: "monopoly", ingredient });
      break;
    }
    case "taxes":
      strike(everyoneElse, { type: "taxes" });
      break;
    case "spiceAudit":
      me.garbage += 2 * me.pantry.filter((item) => item === "magicSpice").length;
      strike(
        everyoneElse.filter((i) => state.players[i]!.pantry.includes("magicSpice")),
        { type: "spiceAudit" },
      );
      break;
    case "fridgeRaid":
      if (state.markets[play.market].draw.length === 0) throw new RuleError("soldOut");
      addChoice(state, me, { type: "raid", market: play.market });
      break;
    case "rats":
      state.rats[play.market] = { owner: player, paid: 0, day: state.day };
      break;
    case "specialOrder":
      me.pantry.push(takeFromDisplay(state, play.market, play.slot));
      break;
    case "discount":
      me.today.discount = true;
      break;
    case "spree":
      me.today.spree = true;
      break;
    case "jackpot":
      if (new Set(me.pantry).size === me.pantry.length) throw new RuleError("nothingToGain");
      me.money += JACKPOT;
      break;
    case "recycling":
      if (me.garbage === 0) throw new RuleError("nothingToGain");
      me.money += removeGarbage(me, 3) * 100;
      break;
  }
}
