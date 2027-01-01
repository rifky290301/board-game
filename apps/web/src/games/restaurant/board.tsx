"use client";

import type { SeatView } from "@kj/game";
import { MARKETS, type GameView, type Market } from "@kj/game/restaurant";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { MysteryGoods, Stall, type Planning, type StallLayout } from "./stall";
import { SupplierSign, SupplierStall } from "./supplier";
import type { Order } from "./table";

/**
 * Where each market lies around the edge.
 * Everything here looks at the width of the board, because the panels beside it take
 * a different share of every screen.
 */
const SITES: Record<Market, string> = {
  carbs: "order-2 col-span-3 @2xl:col-[1/3] @2xl:row-start-1",
  garden: "order-3 col-span-3 @2xl:col-[3/5] @2xl:row-start-1",
  prepared: "order-4 col-span-2 @2xl:col-[1/2] @2xl:row-start-2",
  mystery: "order-6 col-span-2 @2xl:col-[4/5] @2xl:row-start-2",
  vegetables: "order-7 col-span-3 @2xl:col-[1/3] @2xl:row-start-3",
  meat: "order-8 col-span-3 @2xl:col-[3/5] @2xl:row-start-3",
};

/**
 * The markets on the left and right are narrow and high. Special ingredients need room for
 * what they do, so those are in a list; the others have pictures as large as anywhere else.
 */
const LAYOUTS: Partial<Record<Market, StallLayout>> = { prepared: "square", mystery: "list" };

/**
 * The markets around the edge and the supplier in the middle, as on the table.
 *
 * On a wide board the middle also holds whatever the phase asks for. A narrow one has no
 * room for that: there the middle only has the sign of the supplier, what matters now
 * goes above the board, and the rest below it.
 */
export function Board({
  view,
  seats,
  orders,
  planning,
  news,
  barter,
}: {
  view: GameView;
  seats: SeatView[];
  orders: Order[];
  planning: Planning | null;
  /** What this phase asks from you. */
  news: ReactNode;
  barter: ReactNode;
}) {
  const { t } = useI18n();
  const { index } = view.you;
  const shopping = view.phase === "shop";
  const atSupplier = shopping && view.players[index]!.today.place === "supplier";
  const asked = view.offers.some(({ to }) => to === index);
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-6 gap-1.5 rounded-2xl bg-board p-1.5 [--art:3rem] tall:[--art:4rem] @2xl:min-h-full @2xl:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)_12rem] @2xl:grid-rows-[auto_minmax(16rem,1fr)_auto] @2xl:gap-2 @2xl:p-2">
      <div className="contents @2xl:relative @2xl:col-[2/4] @2xl:row-start-2 @2xl:block @2xl:rounded-2xl @2xl:bg-road">
        {/* The line along the middle of the road around the supplier. */}
        <span
          className="pointer-events-none absolute inset-1.5 hidden rounded-xl border-2 border-dashed border-road-line @2xl:block"
          aria-hidden
        />
        <div
          key={view.phase}
          className="contents @2xl:absolute @2xl:inset-3.5 @2xl:flex @2xl:flex-col @2xl:gap-2 @2xl:overflow-y-auto @2xl:rounded-xl"
        >
          <div className="order-1 col-span-full flex flex-col gap-2 empty:hidden">{news}</div>
          {barter && <div className={cn("col-span-full", asked ? "order-1" : "order-10")}>{barter}</div>}
          {/* It may grow but not shrink: a stall hides what does not fit, and the middle scrolls. */}
          <SupplierStall
            view={view}
            seats={seats}
            planning={planning}
            className={cn("col-span-full @2xl:shrink-0 @2xl:grow", atSupplier ? "order-1" : "order-11")}
          />
        </div>
      </div>
      <SupplierSign view={view} seats={seats} planning={planning} className="order-5 col-span-2 @2xl:hidden" />
      {MARKETS.map((market) => (
        <Stall
          key={market}
          market={market}
          layout={LAYOUTS[market]}
          orders={orders}
          view={view}
          seats={seats}
          planning={planning}
          className={SITES[market]}
        />
      ))}
      <section
        aria-label={t.restaurant.places.mystery}
        className="order-9 col-span-full rounded-xl bg-card p-2.5 @2xl:hidden"
      >
        <MysteryGoods display={view.markets.mystery.display} />
      </section>
    </div>
  );
}
