"use client";

import {
  cardPrice,
  COFFEE_PRICE,
  DUMP_PRICE,
  upgradePrice,
  UPGRADES,
  type Upgrade,
} from "@kj/game/restaurant";
import { CheckIcon } from "lucide-react";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientArt } from "./art/ingredients";
import { SupplyArt, type Supply } from "./art/supplies";
import { tinted } from "./palette";
import { Frame, tileButton, type StallProps } from "./stall";

/** The books have the colours of the recipes that they are for. */
const COLORS: Record<Upgrade | "card" | "dump" | "coffee", string> = {
  basicBook: "#0e7c86",
  gourmetBook: "#c27c00",
  cooktop: "#c8392f",
  ads: "#2b7bb5",
  celebrity: "#7a3fb0",
  card: "#2f4f96",
  dump: "#2f9144",
  coffee: "#8a5a33",
};

interface Good {
  key: keyof typeof COLORS;
  name: string;
  text: string;
  price: string;
  /** `none`: there is nothing to dump or to sell. */
  state: "ready" | "short" | "owned" | "none";
  missing?: number;
  act: () => void;
}

function GoodArt({ item, className }: { item: Good["key"]; className?: string }) {
  if (item === "coffee") return <IngredientArt item="luwakCoffee" className={className} />;
  return <SupplyArt item={item === "dump" ? "bin" : item} className={className} />;
}

/** A price tag, with the hole for its string. */
function Tag({ good, active }: { good: Good; active: boolean }) {
  const r = useI18n().t.restaurant;
  const owned = good.state === "owned";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-l-full rounded-r-md py-0.5 pr-2 pl-1.5 text-xs leading-tight font-extrabold tabular-nums",
        owned
          ? "bg-done text-white"
          : active && good.state === "ready"
            ? "bg-primary text-primary-foreground"
            : "bg-card",
      )}
    >
      {owned ? (
        <CheckIcon className="size-3" strokeWidth={4} aria-hidden />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-45" aria-hidden />
      )}
      {owned ? r.shop.owned : good.price}
    </span>
  );
}

/**
 * The picture is beside everything else, or only beside the name when the card is narrow.
 * On the widest board the cards are high, and it gets the whole top.
 */
function GoodCard({ good, active }: { good: Good; active: boolean }) {
  const r = useI18n().t.restaurant;
  const { key, name, text, state, missing } = good;
  const color = COLORS[key];
  const idle = active && (state === "short" || state === "none");
  return (
    <span
      className={cn(
        "grid h-full w-full grid-cols-[auto_minmax(0,1fr)] content-start gap-x-2 gap-y-1 rounded-lg p-1.5 text-left",
        "@5xl/table:grid-cols-1 @5xl/table:grid-rows-[auto_auto_auto_1fr] @5xl/table:p-2 @min-[11rem]/good:grid-rows-[auto_1fr_auto] @min-[11rem]/good:gap-y-0.5 @min-[11rem]/good:py-[5px]",
      )}
      style={{ background: tinted(color) }}
    >
      <span
        className="grid place-items-center self-stretch rounded-md p-1 @5xl/table:py-2.5 @min-[11rem]/good:row-span-3 @min-[11rem]/good:px-0.5"
        style={{ background: `color-mix(in oklab, ${color} calc(var(--tint) * 1.6), var(--card))` }}
      >
        <GoodArt item={key} className={cn("size-9 @5xl/table:size-18 @min-[11rem]/good:size-9.5", idle && "opacity-45 grayscale-60")} />
      </span>
      <span className="self-center text-[13px] leading-tight font-extrabold @min-[11rem]/good:tracking-tight">{name}</span>
      <span className="col-span-full text-[11px] leading-tight text-pretty text-muted-foreground @min-[11rem]/good:col-span-1">
        {text}
      </span>
      <span className="col-span-full flex flex-wrap items-center gap-x-1.5 gap-y-0.5 self-end @min-[11rem]/good:col-span-1">
        <Tag good={good} active={active} />
        {active && state === "short" && missing !== undefined && (
          <span className="text-[11px] leading-tight font-semibold text-muted-foreground">
            {r.shop.short(r.money(missing))}
          </span>
        )}
      </span>
    </span>
  );
}

const SIGN: Supply[] = ["basicBook", "cooktop", "ads", "celebrity", "card", "bin"];

/** Only the name of the supplier and who is there, for the middle of a narrow board. */
export function SupplierSign(props: StallProps) {
  const { t } = useI18n();
  const { view } = props;
  const active = view.phase === "shop" && view.players[view.you.index]!.today.place === "supplier";
  return (
    <Frame place="supplier" active={active} {...props}>
      <ul className="grid flex-1 grid-cols-3 place-items-center content-center gap-1.5 px-2 pb-2">
        {SIGN.map((item) => (
          <li key={item}>
            <SupplyArt item={item} className="size-7" />
          </li>
        ))}
      </ul>
      <p className="px-2 pb-2 text-[11px] leading-tight text-muted-foreground">{t.restaurant.shop.supplierHint}</p>
    </Frame>
  );
}

/** Sells everything that is not food, and takes the garbage. */
export function SupplierStall(props: StallProps) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { view } = props;
  const { index } = view.you;
  const me = view.players[index]!;
  const active = view.phase === "shop" && me.today.place === "supplier";
  const coffees = me.pantry.filter((item) => item === "luwakCoffee").length;
  const sale = (price: number): Pick<Good, "price" | "state" | "missing"> => ({
    price: r.money(price),
    state: me.money < price ? "short" : "ready",
    missing: price - me.money,
  });
  const goods: Good[] = [
    ...UPGRADES.map((upgrade): Good => {
      return {
        key: upgrade,
        name: r.upgrades[upgrade][0],
        text: r.shop.brief[upgrade],
        ...sale(upgradePrice(view, index, upgrade)),
        ...(me.upgrades.includes(upgrade) && { state: "owned" }),
        act: () => gameClient.act({ type: "buyUpgrade", upgrade }),
      };
    }),
    {
      key: "card",
      name: r.shop.card,
      text: r.shop.cardText,
      ...sale(cardPrice(view, index)),
      act: () => gameClient.act({ type: "buyCard" }),
    },
    {
      key: "dump",
      name: r.shop.dump,
      text: r.shop.dumpText(me.garbage),
      ...sale(DUMP_PRICE),
      ...(me.garbage === 0 && { state: "none" }),
      act: () => gameClient.act({ type: "dump", count: 1 }),
    },
    {
      key: "coffee",
      name: r.shop.coffee,
      text: r.shop.coffeeText(coffees),
      price: `+${r.money(COFFEE_PRICE)}`,
      state: coffees === 0 ? "none" : "ready",
      act: () => gameClient.act({ type: "sellCoffee" }),
    },
  ];
  return (
    <Frame place="supplier" active={active} {...props}>
      <ul className="grid flex-1 grid-cols-2 gap-1.5 px-2 pb-2 @lg:grid-cols-4 @2xl:grid-cols-1 @3xl:grid-cols-2 @5xl:grid-cols-4">
        {goods.map((good) => (
          <li key={good.key} className="@container/good flex min-w-0">
            {active ? (
              <button
                type="button"
                disabled={good.state !== "ready"}
                onClick={good.act}
                className={cn(tileButton, "w-full")}
              >
                <GoodCard good={good} active />
              </button>
            ) : (
              <GoodCard good={good} active={false} />
            )}
          </li>
        ))}
      </ul>
    </Frame>
  );
}
