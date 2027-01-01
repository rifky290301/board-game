"use client";

import type { SeatView } from "@kj/game";
import {
  canVisit,
  hasRats,
  heldFor,
  ingredientPrice,
  isDisplayBlocked,
  type GameView,
  type Ingredient,
  type Market,
  type Place,
  type Plan,
} from "@kj/game/restaurant";
import { PackageIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PLACE_COLORS } from "./palette";
import { PlayerFace } from "./player-face";
import { wantedFor, type Order } from "./table";
import { Tile } from "./tile";

/** Set while you are choosing where to go. */
export interface Planning {
  plan: Plan | null;
  /** Places that are not possible. */
  closed: Place | null;
  /** null once it is decided. */
  onChange: ((plan: Plan) => void) | null;
}

export interface StallProps {
  view: GameView;
  seats: SeatView[];
  planning: Planning | null;
  className?: string;
}

/** The awning, the name and the chefs who are here. The name chooses the place. */
export function Frame({
  place,
  price,
  view,
  seats,
  planning,
  active,
  className,
  children,
}: StallProps & { place: Place; price?: string; active: boolean; children: ReactNode }) {
  const { t } = useI18n();
  const name = t.restaurant.places[place];
  const color = PLACE_COLORS[place];
  const chosen = planning?.plan?.place === place;
  const choose = planning?.closed === place ? null : planning?.onChange;
  const visitors = view.players.flatMap(({ today, chef }, i) => (today.place === place ? [{ seat: seats[i]!, chef }] : []));
  const title = (
    <>
      <span className="leading-tight font-extrabold @max-2xl:text-[13px]">{name}</span>
      {price && (
        <span className="text-[11px] leading-tight font-semibold text-muted-foreground @2xl:text-[13px]">
          {price}
        </span>
      )}
    </>
  );
  return (
    <section
      data-place={place}
      aria-label={name}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-xl border-2 border-transparent bg-card transition-opacity",
        (chosen || active) && "border-primary",
        // Nothing to do here now, but still worth looking at for tomorrow.
        !planning && !active && view.phase === "shop" && "opacity-70",
        planning?.closed === place && "opacity-50",
        className,
      )}
    >
      <div
        className="awning h-3 shrink-0 @2xl:h-3.5"
        style={{ "--awning": color } as React.CSSProperties}
        aria-hidden
      />
      <header className="flex min-h-8 items-center gap-2 px-2 @2xl:px-2.5 tall:min-h-9">
        {choose ? (
          <button
            type="button"
            aria-pressed={chosen && planning?.plan?.want === null}
            aria-label={t.restaurant.plan.goHere(name)}
            onClick={() => choose({ place, want: null })}
            className="-ml-1.5 flex min-h-8 min-w-0 flex-1 flex-wrap tall:min-h-9 content-center items-baseline gap-x-2 rounded-md px-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-4"
          >
            {title}
          </button>
        ) : (
          <h2 className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">{title}</h2>
        )}
        {/* A small stall has no room beside its name, so there the chefs stand on the awning. */}
        <span className="flex shrink-0 -space-x-1.5 @max-2xl:absolute @max-2xl:top-0 @max-2xl:right-0.5">
          {visitors.map(({ seat, chef }) => (
            <span key={seat.id} title={seat.name}>
              <PlayerFace seat={seat} chef={chef} className="size-5.5 text-[10px] ring-1 ring-card @2xl:size-8 @2xl:text-xs" />
              <span className="sr-only">{seat.name}</span>
            </span>
          ))}
        </span>
      </header>
      {children}
    </section>
  );
}

export const tileButton =
  "flex min-w-0 rounded-lg outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring enabled:hover:shadow-[0_0_0_2px_var(--input)] enabled:active:translate-y-px aria-pressed:ring-3 aria-pressed:ring-primary";

/**
 * How the ingredients are laid out on a wide board: all beside each other, two by two, or
 * one below the other. On a narrow board the last two are the same.
 */
export type StallLayout = "line" | "square" | "list";

/** A market: what is on display, and the stockroom behind it. */
export function Stall({
  market,
  orders,
  layout = "line",
  ...props
}: StallProps & {
  market: Market;
  orders: Order[];
  layout?: StallLayout;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const list = layout === "list";
  const { view, seats, planning } = props;
  const { index } = view.you;
  const me = view.players[index]!;
  const { display, shelfCount } = view.markets[market];
  const shopping = view.phase === "shop" && canVisit(view, index, market);
  const rats = view.rats[market];
  const ratted = hasRats(view, index, market);
  const blocked = isDisplayBlocked(view, index, market);
  const price = ingredientPrice(view, index, market, false);
  const shelfPrice = ingredientPrice(view, index, market, true);
  const choose = planning?.closed === market ? null : planning?.onChange;
  const plan = planning?.plan?.place === market ? planning.plan : null;
  const free = shopping && !ratted;
  const blocker = blocked && view.players.findIndex(({ chef, today }, i) => i !== index && chef === "blockCounters" && today.place === market);
  const due = rats ? Math.min(me.money, 500 - rats.paid) : 0;

  return (
    <Frame place={market} price={r.money(price)} active={shopping} {...props}>
      <ul
        className={cn(
          "grid flex-1 gap-1 px-1.5 pt-0.5 pb-1.5 @2xl:gap-1.5 @2xl:px-2 @2xl:pb-2",
          layout === "line" ? "grid-cols-3 @2xl:grid-cols-5" : "grid-cols-2",
          list && "@2xl:grid-cols-1",
        )}
      >
        {display.map((item, slot) => {
          if (!item) {
            return (
              <li
                key={slot}
                className={cn(
                  "grid min-h-15 place-items-center rounded-lg border-2 border-dashed text-[11px] font-semibold text-muted-foreground",
                  list ? "@2xl:min-h-11" : "@2xl:tall:min-h-20",
                )}
              >
                {r.shop.sold}
              </li>
            );
          }
          const name = r.ingredients[item];
          const effect = r.effects[item];
          const marks = wantedFor(orders, item);
          const holder = view.phase === "shop" ? heldFor(view, index, market, slot) : null;
          const mine = view.phase !== "cook" && me.today.place === market && me.today.want === slot;
          const tile = (
            <Tile
              item={item}
              marks={marks}
              row={list}
              className={cn(
                "h-full justify-center @max-2xl:px-0 @max-2xl:text-[10px] @max-2xl:tracking-tight",
                list && "@2xl:justify-start",
              )}
            >
              {effect && (
                <span className="hidden text-[11px] leading-[1.15] text-muted-foreground @2xl:block">{effect}</span>
              )}
            </Tile>
          );
          // The label of a button hides the words inside it.
          const withEffect = (label: string) => (effect ? `${label}. ${effect}` : label);
          // Like a chef that stands on the ingredient.
          const standing = mine ? index : holder;
          const held = mine ? r.shop.heldForYou : holder !== null && r.shop.heldFor(seats[holder]!.name);
          const badge = standing !== null && held && (
            <span className="pointer-events-none absolute -top-1 -right-1">
              <PlayerFace
                seat={seats[standing]!}
                chef={view.players[standing]!.chef}
                className="size-6 text-[11px] ring-1 ring-card @2xl:size-7"
              />
              <span className="sr-only">{held}</span>
            </span>
          );
          return (
            <li key={slot} className="relative flex min-w-0" title={held || undefined}>
              {choose ? (
                <button
                  type="button"
                  aria-pressed={plan?.want === slot}
                  aria-label={withEffect(r.plan.want(name, r.places[market]))}
                  onClick={() => choose({ place: market, want: slot })}
                  className={cn(tileButton, "w-full")}
                >
                  {tile}
                </button>
              ) : free && !blocked ? (
                <button
                  type="button"
                  aria-label={withEffect(r.shop.buy(name, r.money(price)))}
                  title={r.shop.buy(name, r.money(price))}
                  disabled={holder !== null || me.money < price}
                  onClick={() => gameClient.act({ type: "buy", market, slot })}
                  className={cn(tileButton, "w-full disabled:opacity-50", mine && "ring-3 ring-primary")}
                >
                  {tile}
                </button>
              ) : (
                <span
                  className={cn(
                    "flex w-full min-w-0 rounded-lg",
                    (mine || plan?.want === slot) && "ring-3 ring-primary",
                    shopping && "opacity-50",
                  )}
                >
                  {tile}
                </span>
              )}
              {badge}
            </li>
          );
        })}
        {/* It fills what is left of the last row. */}
        <li className={cn("col-span-2 flex min-w-0", layout !== "square" && "@2xl:col-span-1")}>
          <Stockroom
            layout={layout}
            count={shelfCount}
            price={shelfPrice === price ? null : r.money(shelfPrice)}
            label={r.shop.buyShelf(r.places[market], r.money(shelfPrice))}
            onBuy={free ? () => gameClient.act({ type: "buyShelf", market }) : null}
            disabled={shelfCount === 0 || me.money < shelfPrice}
          />
        </li>
      </ul>
      {shopping && typeof blocker === "number" && blocker >= 0 && (
        <Note>{r.shop.blocked(seats[blocker]!.name)}</Note>
      )}
      {rats && (
        <Note>
          {rats.owner === index ? r.shop.ratsYou : r.shop.rats(seats[rats.owner]!.name)}
          {view.phase === "shop" && rats.owner !== index && rats.day !== view.day && due >= 100 && (
            <Button
              variant="outline"
              className="mt-1.5 h-auto min-h-9 w-full px-2 py-1 text-xs font-bold whitespace-normal"
              onClick={() => gameClient.act({ type: "payRats", market, amount: 100 })}
            >
              {r.shop.payRats(r.money(100), r.money(rats.paid))}
            </Button>
          )}
        </Note>
      )}
    </Frame>
  );
}

/** What the special ingredients on display can do, for a narrow board: a wide one says it in the market. */
export function MysteryGoods({ display }: { display: (Ingredient | null)[] }) {
  const r = useI18n().t.restaurant;
  const items = [...new Set(display)].filter((item) => item !== null);
  return (
    <ul className="flex flex-col gap-0.5 text-[11.5px] leading-tight text-muted-foreground">
      {items.length === 0 && <li>{r.shop.sold}</li>}
      {items.map((item) => (
        <li key={item}>
          <b className="text-foreground">{r.capital(r.ingredients[item])}:</b> {r.effects[item]}
        </li>
      ))}
    </ul>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <div className="px-2.5 pb-2 text-[13px] font-semibold">{children}</div>;
}

/** The back of an ingredient: you only see what it is after buying it. */
function Stockroom({
  count,
  price,
  label,
  onBuy,
  disabled,
  layout,
}: {
  count: number;
  /** Only when it differs from the price of the display. */
  price: string | null;
  label: string;
  /** null while you cannot buy here. */
  onBuy: (() => void) | null;
  disabled: boolean;
  layout: StallLayout;
}) {
  const { t } = useI18n();
  /** The words beside the picture instead of below it. */
  const row = layout !== "line";
  const list = layout === "list";
  const s = t.restaurant.screen;
  const face = (
    <span
      className={cn(
        "flex h-full w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed border-input px-0.5 py-1 text-center",
        row && "flex-row gap-1.5 @2xl:gap-2",
        list && "@2xl:justify-start @2xl:px-1.5",
      )}
    >
      <PackageIcon
        className={cn(
          "size-[45%] max-h-8 min-h-5 text-muted-foreground",
          row && "size-5 shrink-0 @2xl:size-6",
          // As wide as the pictures above it.
          list && "@2xl:w-9 @2xl:tall:w-11",
        )}
        strokeWidth={1.75}
        aria-hidden
      />
      <span className={cn("flex min-w-0 flex-col gap-0.5", row && "text-left")}>
        <span className={cn("text-[11px] leading-[1.1] font-semibold", row && "@2xl:text-xs")}>{s.shelf}</span>
        <span className="text-[10px] leading-[1.1] text-muted-foreground tabular-nums">
          {price ?? (count === 0 ? s.shelfEmpty : s.shelfCount(count))}
        </span>
      </span>
    </span>
  );
  if (!onBuy) return face;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onBuy}
      className={cn(tileButton, "w-full disabled:opacity-50")}
    >
      {face}
    </button>
  );
}
