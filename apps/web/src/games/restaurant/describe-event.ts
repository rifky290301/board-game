import { CHEFS, getRecipe, LEVELS, type LogEntry } from "@kj/game/restaurant";
import type { SeatView } from "@kj/game";
import type { Dictionary } from "@/lib/i18n/id";

export function describeEvent(event: LogEntry, seats: SeatView[], t: Dictionary): string {
  const r = t.restaurant;
  const { log } = r;
  if (event.type === "day") return log.day(event.day);
  const nameOf = (player: number) => seats[player]?.name ?? "?";
  const name = nameOf(event.player);
  switch (event.type) {
    case "chef":
      return log.chef(name, CHEFS[event.chef]);
    case "power":
      return log.power(name, CHEFS[event.power]);
    case "card":
      return log.card(name, r.cards[event.card][0]);
    case "hit": {
      const target = nameOf(event.target);
      const item = event.ingredient ? r.ingredients[event.ingredient] : "";
      const amount = r.money(event.amount ?? 0);
      switch (event.strike) {
        case "steal":
        case "requisition":
          return log[event.strike](name, target, item);
        case "monopoly":
          return log.monopoly(name, target, event.amount ?? 0, item);
        case "spoil":
          return log.spoil(target, item);
        case "robbery":
          return log.takeMoney(name, target, amount);
        case "inspector":
        case "toll":
        case "taxes":
          return log[event.strike](name, target, amount);
        case "spiceAudit":
          return log.spiceAudit(target, event.amount ?? 0);
        case "contamination":
        case "critic":
        case "closure":
        case "roadblock":
          return log[event.strike](target);
        case "pickpocket":
        case "evict":
        case "swap":
        case "giveGarbage":
          return log[event.strike](name, target);
      }
    }
    // Every strike has returned above, so nothing falls through.
    case "blocked":
      return log.blocked(name);
    case "auction":
      return log.auction(name, r.ingredients[event.ingredient], r.money(event.money));
    case "buy":
      return event.price === 0
        ? log.free(name, r.ingredients[event.ingredient])
        : log.buy(name, r.ingredients[event.ingredient], r.money(event.price));
    case "upgrade":
      return log.upgrade(name, r.upgrades[event.upgrade][0]);
    case "buyCard":
    case "sellCoffee":
    case "reopen":
      return log[event.type](name);
    case "dump":
      return log.dump(name, event.count);
    case "payRats":
      return log.payRats(name, r.places[event.market], r.money(event.amount));
    case "trade":
      return log.trade(name, nameOf(event.partner));
    case "cook":
      return log.cook(name, getRecipe(event.recipeId).name, event.points);
    case "level":
      return log.level(name, LEVELS[event.level - 1]!);
  }
}
