import { MARKET_INFO } from "../data/ingredients";
import type { Auction, GameState } from "../types";
import { RuleError } from "./error";
import { charge, log, takeFromDisplay, takeOut } from "./state";
import { receive } from "./shop";
import { hasRats, isDisplayBlocked } from "./table";

/** Keeps the wishes that can come true, and starts an auction where they clash. */
export function settleWishes(state: GameState) {
  const slots = new Map<string, Auction>();
  state.players.forEach(({ today, money }, player) => {
    const { place, want } = today;
    if (!place || place === "supplier" || want === null) return;
    const ingredient = state.markets[place].display[want];
    const possible =
      ingredient &&
      money >= MARKET_INFO[place].price &&
      !hasRats(state, player, place) &&
      !isDisplayBlocked(state, player, place);
    if (!possible) {
      today.want = null;
      return;
    }
    const key = `${place}:${want}`;
    const auction = slots.get(key) ?? { market: place, slot: want, ingredient, bidders: [], high: null };
    auction.bidders.push(player);
    slots.set(key, auction);
  });

  state.auctions = [...slots.values()].filter(({ bidders }) => bidders.length > 1);
  for (const { bidders } of state.auctions) {
    // The auction decides who gets it, so it is not held for anyone.
    for (const player of bidders) state.players[player]!.today.want = null;
  }
}

function auctionOf(state: GameState, player: number): Auction {
  const auction = state.auctions.find(({ bidders }) => bidders.includes(player));
  if (!auction) throw new RuleError("notBidding");
  // Whoever leads can only wait for the others.
  if (auction.high?.player === player) throw new RuleError("alreadyDone");
  return auction;
}

export function bid(state: GameState, player: number, money: number, garbage: number) {
  const auction = auctionOf(state, player);
  const { high, market } = auction;
  const mine = state.players[player]!.money;
  if (money > mine) throw new RuleError("notEnoughMoney");
  const enough =
    garbage === 0
      ? money >= MARKET_INFO[market].price && money > (high?.money ?? 0)
      : money === mine && money === high?.money && garbage > high.garbage;
  if (!enough) throw new RuleError("bidTooLow");
  auction.high = { player, money, garbage };
}

export function fold(state: GameState, player: number) {
  const auction = auctionOf(state, player);
  takeOut(auction.bidders, player);
  const [winner] = auction.bidders;
  if (winner === undefined || auction.bidders.length > 1) return;

  const { market, slot, high } = auction;
  const { money, garbage } = high ?? { money: MARKET_INFO[market].price, garbage: 0 };
  const buyer = state.players[winner]!;
  charge(buyer, money);
  buyer.garbage += garbage;
  takeOut(state.auctions, auction);
  log(state, { type: "auction", player: winner, ingredient: auction.ingredient, money, garbage });
  receive(state, winner, takeFromDisplay(state, market, slot), money, false);
}
