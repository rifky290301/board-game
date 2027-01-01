"use client";

import type { SeatView } from "@kj/game";
import { MARKET_INFO, type Auction, type GameView } from "@kj/game/restaurant";
import { GavelIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Stepper } from "./choices";
import { PlayerFace } from "./player-face";
import { Tile } from "./tile";

export function Auctions({ view, seats }: { view: GameView; seats: SeatView[] }) {
  // Yours first, because that is the one that waits for you.
  const { index } = view.you;
  const sorted = view.auctions.toSorted(
    (a, b) => Number(b.bidders.includes(index)) - Number(a.bidders.includes(index)),
  );
  return sorted.map((auction) => (
    <AuctionCard
      // A new bid starts again from the lowest one that is possible.
      key={`${auction.market}:${auction.slot}:${auction.high?.money ?? 0}:${auction.high?.garbage ?? 0}`}
      auction={auction}
      view={view}
      seats={seats}
    />
  ));
}

function AuctionCard({ auction, view, seats }: { auction: Auction; view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index } = view.you;
  const { money } = view.players[index]!;
  const { market, ingredient, bidders, high } = auction;
  const start = MARKET_INFO[market].price;
  const lowest = high ? high.money + 100 : start;
  const [amount, setAmount] = useState(lowest);
  const bidding = bidders.includes(index);
  const leading = high?.player === index;
  const tied = high !== null && high.money === money;
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-xl border-2 border-transparent bg-card p-3",
        bidding && "border-primary",
      )}
    >
      <div className="flex items-center gap-3">
        <span className="w-17 shrink-0">
          <Tile item={ingredient} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-start gap-1.5 leading-tight font-extrabold">
            <GavelIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            {r.auction.title(r.ingredients[ingredient], r.places[market])}
          </h2>
          <p className="mt-1" aria-live="polite">
            {high
              ? r.auction.high(seats[high.player]!.name, r.money(high.money)) +
                (high.garbage > 0 ? r.auction.plusGarbage(high.garbage) : "")
              : r.auction.noBid(r.money(start))}
          </p>
          <span className="mt-1.5 flex gap-1">
            {bidders.map((player) => (
              <PlayerFace
                key={player}
                seat={seats[player]!}
                chef={view.players[player]!.chef}
                className={cn("size-8", high?.player === player && "ring-2 ring-primary ring-offset-1")}
              />
            ))}
          </span>
        </div>
      </div>
      {!bidding ? (
        <p className="text-muted-foreground">{r.auction.watching}</p>
      ) : leading ? (
        <p className="font-bold">{r.auction.lead}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {lowest <= money && (
              <>
                <Stepper
                  value={amount}
                  text={r.money(amount)}
                  min={lowest}
                  max={money}
                  step={100}
                  less={r.auction.less}
                  more={r.auction.more}
                  onChange={setAmount}
                />
                <Button
                  className="h-11 flex-1 px-4 font-bold order-1 basis-full @5xl:order-none @5xl:basis-auto"
                  onClick={() => gameClient.act({ type: "bid", money: amount, garbage: 0 })}
                >
                  {r.auction.bid(r.money(amount))}
                </Button>
              </>
            )}
            {tied && (
              <Button
                className="h-auto min-h-11 flex-1 px-4 py-1.5 font-bold whitespace-normal"
                onClick={() => gameClient.act({ type: "bid", money, garbage: high.garbage + 1 })}
              >
                {r.auction.bidGarbage(r.money(money), high.garbage + 1)}
              </Button>
            )}
            <Button
              variant="outline"
              className="h-11 flex-1 px-4 font-bold @5xl:flex-none"
              onClick={() => gameClient.act({ type: "fold" })}
            >
              {r.auction.fold}
            </Button>
          </div>
          <p className="text-[13px] text-muted-foreground">
            {tied ? r.auction.tie : r.auction.money(r.money(money))}
          </p>
        </>
      )}
    </section>
  );
}
