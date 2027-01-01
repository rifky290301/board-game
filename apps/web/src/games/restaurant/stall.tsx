"use client";

import type { SeatView } from "@kj/game";
import {
  canVisit,
  cardPrice,
  COFFEE_PRICE,
  DUMP_PRICE,
  hasRats,
  heldFor,
  ingredientPrice,
  isDisplayBlocked,
  upgradePrice,
  UPGRADES,
  type GameView,
  type Market,
  type Place,
  type Plan,
} from "@kj/game/restaurant";
import { CoffeeIcon, LayersIcon, PackageIcon, StarIcon, Trash2Icon, WalletIcon, type LucideIcon } from "lucide-react";
import { BookOpenIcon, CookingPotIcon, MegaphoneIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PLACE_COLORS, tinted } from "./palette";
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

interface StallProps {
  view: GameView;
  seats: SeatView[];
  planning: Planning | null;
  className?: string;
}

/** The awning, the name and the chefs who are here. The name chooses the place. */
function Frame({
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
  const visitors = view.players.flatMap(({ today }, i) => (today.place === place ? [seats[i]!] : []));
  const title = (
    <>
      <span className="truncate font-extrabold">{name}</span>
      {price && <span className="shrink-0 text-[13px] font-semibold text-muted-foreground">{price}</span>}
    </>
  );
  return (
    <section
      data-place={place}
      aria-label={name}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border-2 border-transparent bg-card transition-opacity",
        (chosen || active) && "border-primary",
        // Nothing to do here now, but still worth looking at for tomorrow.
        !planning && !active && view.phase === "shop" && "opacity-70",
        planning?.closed === place && "opacity-50",
        className,
      )}
    >
      <div
        className="awning h-3.5 shrink-0"
        style={{ "--awning": color } as React.CSSProperties}
        aria-hidden
      />
      <header className="flex min-h-9 items-center gap-2 px-2.5">
        {choose ? (
          <button
            type="button"
            aria-pressed={chosen && planning?.plan?.want === null}
            aria-label={t.restaurant.plan.goHere(name)}
            onClick={() => choose({ place, want: null })}
            className="-ml-1.5 flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-4"
          >
            {title}
          </button>
        ) : (
          <h2 className="flex min-w-0 flex-1 items-center gap-2">{title}</h2>
        )}
        <span className="flex shrink-0 -space-x-1.5">
          {visitors.map((seat) => (
            <span key={seat.id} title={seat.name}>
              <PlayerBadge {...seat} className="size-6.5 text-xs ring-2 ring-card" />
              <span className="sr-only">{seat.name}</span>
            </span>
          ))}
        </span>
      </header>
      {children}
    </section>
  );
}

const tileButton =
  "flex min-w-0 rounded-lg outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring enabled:hover:shadow-[0_0_0_2px_var(--input)] enabled:active:translate-y-px aria-pressed:ring-3 aria-pressed:ring-primary";

/** A market: what is on display, and the stockroom behind it. */
export function Stall({ market, orders, ...props }: StallProps & { market: Market; orders: Order[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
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
      <ul className="grid auto-cols-fr grid-flow-col items-stretch gap-1.5 px-2 pt-1 pb-2">
        {display.map((item, slot) => {
          if (!item) {
            return (
              <li
                key={slot}
                className="grid place-items-center rounded-lg border-2 border-dashed text-[11px] font-semibold text-muted-foreground"
              >
                {r.shop.sold}
              </li>
            );
          }
          const name = r.ingredients[item];
          const marks = wantedFor(orders, item);
          const holder = view.phase === "shop" ? heldFor(view, index, market, slot) : null;
          const mine = me.today.place === market && me.today.want === slot;
          const tile = (
            <Tile item={item} marks={marks} className="h-full">
              {mine && <span className="text-[10px] leading-tight font-bold">{r.shop.heldForYou}</span>}
            </Tile>
          );
          const badge = holder !== null && (
            <span className="absolute -right-1 -bottom-1" title={r.shop.heldFor(seats[holder]!.name)}>
              <PlayerBadge {...seats[holder]!} className="size-5.5 text-[11px] ring-2 ring-card" />
              <span className="sr-only">{r.shop.heldFor(seats[holder]!.name)}</span>
            </span>
          );
          return (
            <li key={slot} className="relative flex min-w-0">
              {choose ? (
                <button
                  type="button"
                  aria-pressed={plan?.want === slot}
                  aria-label={r.plan.want(name, r.places[market])}
                  onClick={() => choose({ place: market, want: slot })}
                  className={cn(tileButton, "w-full")}
                >
                  {tile}
                </button>
              ) : free && !blocked ? (
                <button
                  type="button"
                  aria-label={r.shop.buy(name, r.money(price))}
                  title={r.shop.buy(name, r.money(price))}
                  disabled={holder !== null || me.money < price}
                  onClick={() => gameClient.act({ type: "buy", market, slot })}
                  className={cn(tileButton, "w-full disabled:opacity-50")}
                >
                  {tile}
                </button>
              ) : (
                <span
                  className={cn(
                    "flex w-full min-w-0 rounded-lg",
                    plan?.want === slot && "ring-3 ring-primary",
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
        <li className="flex min-w-0">
          <Stockroom
            count={shelfCount}
            price={shelfPrice === price ? null : r.money(shelfPrice)}
            label={r.shop.buyShelf(r.places[market], r.money(shelfPrice))}
            onBuy={free ? () => gameClient.act({ type: "buyShelf", market }) : null}
            disabled={shelfCount === 0 || me.money < shelfPrice}
          />
        </li>
      </ul>
      {market === "mystery" && (
        <ul className="px-2.5 pb-2 text-xs leading-snug text-muted-foreground">
          {[...new Set(display)].map(
            (item) =>
              item && (
                <li key={item}>
                  <b className="text-foreground">{r.capital(r.ingredients[item])}:</b> {r.effects[item]}
                </li>
              ),
          )}
        </ul>
      )}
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
}: {
  count: number;
  /** Only when it differs from the price of the display. */
  price: string | null;
  label: string;
  /** null while you cannot buy here. */
  onBuy: (() => void) | null;
  disabled: boolean;
}) {
  const { t } = useI18n();
  const s = t.restaurant.screen;
  const face = (
    <span className="flex h-full w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed border-input px-0.5 py-1 text-center">
      <PackageIcon className="size-[45%] max-h-8 min-h-5 text-muted-foreground" strokeWidth={1.75} aria-hidden />
      <span className="text-[11px] leading-[1.1] font-semibold">{s.shelf}</span>
      <span className="text-[10px] leading-[1.1] text-muted-foreground tabular-nums">
        {price ?? (count === 0 ? s.shelfEmpty : s.shelfCount(count))}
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

const UPGRADE_ICONS: Record<(typeof UPGRADES)[number], LucideIcon> = {
  basicBook: BookOpenIcon,
  gourmetBook: BookOpenIcon,
  cooktop: CookingPotIcon,
  ads: MegaphoneIcon,
  celebrity: StarIcon,
};

/** Sells everything that is not food, and takes the garbage. */
export function SupplierStall(props: StallProps) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { view } = props;
  const { index } = view.you;
  const me = view.players[index]!;
  const active = view.phase === "shop" && me.today.place === "supplier";
  const coffees = me.pantry.filter((item) => item === "luwakCoffee").length;
  const goods = [
    ...UPGRADES.map((upgrade) => {
      const price = upgradePrice(view, index, upgrade);
      const owned = me.upgrades.includes(upgrade);
      const [name, text] = r.upgrades[upgrade];
      return {
        key: upgrade,
        Icon: UPGRADE_ICONS[upgrade],
        name,
        text,
        price: owned ? r.shop.owned : r.money(price),
        disabled: owned || me.money < price,
        buy: () => gameClient.act({ type: "buyUpgrade", upgrade }),
      };
    }),
    {
      key: "card",
      Icon: LayersIcon,
      name: r.shop.card,
      text: r.shop.cardText,
      price: r.money(cardPrice(view, index)),
      disabled: me.money < cardPrice(view, index),
      buy: () => gameClient.act({ type: "buyCard" }),
    },
    {
      key: "dump",
      Icon: Trash2Icon,
      name: r.shop.dump,
      text: r.shop.dumpText(me.garbage),
      price: r.money(DUMP_PRICE),
      disabled: me.garbage === 0 || me.money < DUMP_PRICE,
      buy: () => gameClient.act({ type: "dump", count: 1 }),
    },
    {
      key: "coffee",
      Icon: CoffeeIcon,
      name: r.shop.coffee,
      text: r.shop.coffeeText(coffees),
      price: `+${r.money(COFFEE_PRICE)}`,
      disabled: coffees === 0,
      buy: () => gameClient.act({ type: "sellCoffee" }),
    },
  ];
  return (
    <Frame place="supplier" active={active} {...props}>
      <ul className="grid grid-cols-2 gap-1.5 px-2 pt-1 pb-2 xl:grid-cols-4">
        {goods.map(({ key, Icon, name, text, price, disabled, buy }) => {
          const face = (
            <span
              className="flex h-full w-full flex-col gap-0.5 rounded-lg px-2 py-1.5 text-left"
              style={{ background: tinted(PLACE_COLORS.supplier) }}
            >
              <span className="flex items-start gap-1.5 text-[13px] leading-tight font-bold">
                <Icon className="size-4 shrink-0" aria-hidden />
                {name}
              </span>
              <span className="text-[11px] leading-tight text-muted-foreground">{text}</span>
              <span className="mt-auto flex items-center gap-1 text-xs font-extrabold tabular-nums">
                <WalletIcon className="size-3" aria-hidden />
                {price}
              </span>
            </span>
          );
          return (
            <li key={key} className="flex">
              {active ? (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={buy}
                  className={cn(tileButton, "w-full disabled:opacity-50")}
                >
                  {face}
                </button>
              ) : (
                face
              )}
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}
