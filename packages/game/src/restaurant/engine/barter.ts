import { getRecipe, type RecipeKind } from "../data/recipes";
import type { Bundle, GameState, PlayerState } from "../types";
import { RuleError } from "./error";
import { hasAll, log, otherPlayer, takeOut } from "./state";
import { MAX_OFFERS } from "./table";

export function makeOffer(state: GameState, player: number, to: number | null, give: Bundle, take: Bundle) {
  const me = state.players[player]!;
  if (to !== null) otherPlayer(state, player, to);
  const mine = state.offers.filter((offer) => offer.from === player);
  if (mine.length >= MAX_OFFERS) throw new RuleError("tooManyOffers");
  if (isEmpty(give) && isEmpty(take)) throw new RuleError("invalidOffer");
  if (take.cards.length > 0 || !sameKinds(give.recipes, take.recipes)) throw new RuleError("invalidOffer");
  if (!canGive(me, give)) throw new RuleError("invalidOffer");
  if (to !== null && !canGive(state.players[to]!, take)) throw new RuleError("invalidOffer");
  state.offers.push({ id: state.nextOffer++, from: player, to, give, take });
}

export function acceptOffer(state: GameState, player: number, offerId: number) {
  const offer = state.offers.find(({ id }) => id === offerId);
  if (!offer || offer.from === player || (offer.to !== null && offer.to !== player)) {
    throw new RuleError("offerGone");
  }
  const { from, give, take } = offer;
  const maker = state.players[from]!;
  const me = state.players[player]!;
  // Both sides may have used or spent something since the offer was made.
  if (!canGive(maker, give)) throw new RuleError("offerGone");
  if (!canGive(me, take)) throw new RuleError("invalidOffer");
  handOver(maker, me, give);
  handOver(me, maker, take);
  if (hasDoubles(maker) || hasDoubles(me)) throw new RuleError("ownsUpgrade");
  takeOut(state.offers, offer);
  log(state, { type: "trade", player: from, partner: player });
}

export function withdrawOffer(state: GameState, player: number, offerId: number) {
  const offer = state.offers.find(({ id }) => id === offerId);
  if (!offer || (offer.from !== player && offer.to !== player)) throw new RuleError("offerGone");
  takeOut(state.offers, offer);
}

function isEmpty({ money, garbage, ...lists }: Bundle): boolean {
  return money === 0 && garbage === 0 && Object.values(lists).every((list) => list.length === 0);
}

/** Everyone always has one recipe of each kind, so a trade cannot change that. */
function sameKinds(a: string[], b: string[]): boolean {
  const kinds = (ids: string[]) => {
    try {
      return ids.map((id) => getRecipe(id).kind).sort();
    } catch {
      throw new RuleError("invalidOffer");
    }
  };
  return kinds(a).join() === kinds(b).join();
}

/** Whether a player has everything on one side of an offer. */
export function canGive(
  player: Pick<PlayerState, "money" | "garbage" | "pantry" | "recipes" | "upgrades"> & { cards?: PlayerState["cards"] },
  bundle: Bundle,
): boolean {
  return (
    bundle.money <= player.money &&
    bundle.garbage <= player.garbage &&
    hasAll(player.pantry, bundle.ingredients) &&
    hasAll(Object.values(player.recipes), bundle.recipes) &&
    hasAll(player.upgrades, bundle.upgrades) &&
    hasAll(player.cards ?? [], bundle.cards)
  );
}

function hasDoubles({ upgrades }: PlayerState): boolean {
  return new Set(upgrades).size !== upgrades.length;
}

function handOver(from: PlayerState, to: PlayerState, bundle: Bundle) {
  from.money -= bundle.money;
  to.money += bundle.money;
  from.garbage -= bundle.garbage;
  to.garbage += bundle.garbage;
  for (const item of bundle.ingredients) takeOut(from.pantry, item);
  to.pantry.push(...bundle.ingredients);
  for (const upgrade of bundle.upgrades) takeOut(from.upgrades, upgrade);
  to.upgrades.push(...bundle.upgrades);
  for (const card of bundle.cards) takeOut(from.cards, card);
  to.cards.push(...bundle.cards);
  // The recipe that comes back goes in the same place, so nothing has to be removed.
  for (const id of bundle.recipes) to.recipes[getRecipe(id).kind satisfies RecipeKind] = id;
}
