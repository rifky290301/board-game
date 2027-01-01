"use client";

import {
  CHEFS,
  LEVELS,
  RESTAURANTS,
  type Bonus,
  type Chef,
  type Cuisine,
  type Perk,
  type PlayerView,
  type Upgrade,
} from "@kj/game/restaurant";
import {
  BookOpenIcon,
  CheckIcon,
  CookingPotIcon,
  LayersIcon,
  MegaphoneIcon,
  PackageIcon,
  SoupIcon,
  StarIcon,
  TagIcon,
  Trash2Icon,
  Undo2Icon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { cn } from "@/lib/utils";
import { ChefPortrait } from "./art/chefs";
import { House } from "./art/houses";
import { UpgradeBadge } from "./upgrade-badge";

export function bonusText(bonus: Bonus, { restaurant: r }: Dictionary): string {
  switch (bonus.type) {
    case "money":
      return r.bonus.money(r.money(bonus.amount));
    case "relief":
      return r.bonus.relief(r.money(bonus.money));
    case "upgrade":
      return r.bonus.upgrade(r.upgrades[bonus.upgrade][0], r.money(bonus.instead));
    case "cards":
      return r.bonus.cards(bonus.draw, bonus.keep);
    case "shelves":
      return r.bonus.shelves(bonus.count);
    case "perk":
      return r.perks[bonus.perk];
  }
}

/** A chef and what they can do. Without the portrait for where they are already to be seen. */
export function ChefCard({
  chef,
  portrait = true,
  children,
}: {
  chef: Chef;
  portrait?: boolean;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-3">
      {portrait && <ChefPortrait chef={chef} className="size-16 shrink-0 rounded-xl" />}
      <div className="min-w-0 flex-1 leading-snug">
        <h3 className="font-extrabold">{CHEFS[chef]}</h3>
        <p className="text-[13px] text-pretty">{t.restaurant.powers[chef]}</p>
        {children}
      </div>
    </div>
  );
}

const BONUS_ICONS: Record<Exclude<Bonus["type"], "upgrade" | "perk">, LucideIcon> = {
  money: WalletIcon,
  relief: Trash2Icon,
  cards: LayersIcon,
  shelves: PackageIcon,
};

const UPGRADE_ICONS: Record<Upgrade, LucideIcon> = {
  basicBook: BookOpenIcon,
  gourmetBook: BookOpenIcon,
  cooktop: CookingPotIcon,
  ads: MegaphoneIcon,
  celebrity: StarIcon,
};

const PERK_ICONS: Record<Perk, LucideIcon> = {
  lessGarbage: Trash2Icon,
  dumpAnywhere: Trash2Icon,
  basicPoint: SoupIcon,
  gourmetPoint: StarIcon,
  dishMoney: WalletIcon,
  keepIngredient: Undo2Icon,
  cheapPrepared: TagIcon,
  cheapMeat: TagIcon,
  cheapMystery: TagIcon,
};

function bonusIcon(bonus: Bonus): LucideIcon {
  if (bonus.type === "upgrade") return UPGRADE_ICONS[bonus.upgrade];
  return bonus.type === "perk" ? PERK_ICONS[bonus.perk] : BONUS_ICONS[bonus.type];
}

/**
 * The bonuses of a restaurant as steps, with a line that fills up on the way to the next.
 * Points can be lost again but a bonus cannot, so `level` says which ones are reached.
 */
export function Bonuses({ cuisine, level, points }: { cuisine: Cuisine; level: number; points: number }) {
  const { t } = useI18n();
  const r = t.restaurant;
  return (
    <div>
      <h4 className="mb-2.5 text-[13px] text-muted-foreground">{r.bonus.title}</h4>
      <ol className="text-[13px] leading-snug">
        {RESTAURANTS[cuisine].levels.map((bonus, i, { length }) => {
          const Icon = bonusIcon(bonus);
          const at = LEVELS[i]!;
          const reached = i < level;
          const next = i === level;
          const until = LEVELS[i + 1];
          const way = until && reached ? (i + 1 < level ? 1 : Math.max(0, (points - at) / (until - at))) : 0;
          return (
            <li
              key={at}
              aria-current={next ? "step" : undefined}
              className={cn("relative flex gap-3", i < length - 1 && "pb-3.5")}
            >
              {i < length - 1 && (
                <span
                  className="absolute top-9 bottom-0 left-[1.03125rem] w-[3px] overflow-hidden bg-input/45"
                  aria-hidden
                >
                  <span
                    className="block w-full bg-done transition-[height] duration-700 motion-reduce:transition-none"
                    style={{ height: `${way * 100}%` }}
                  />
                </span>
              )}
              <span
                className={cn(
                  "relative grid size-9 shrink-0 place-items-center rounded-full border-[3px] transition-colors duration-700 motion-reduce:transition-none",
                  reached && "border-done bg-done text-white",
                  next && "border-primary bg-card",
                  !reached && !next && "border-transparent bg-input/45 text-muted-foreground",
                )}
                aria-hidden
              >
                <Icon className="size-4" strokeWidth={2.25} />
                {reached && (
                  <span className="absolute -right-1.5 -bottom-1 grid size-4.5 place-items-center rounded-full border-2 border-done bg-card text-foreground">
                    <CheckIcon className="size-2.5" strokeWidth={4.5} />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className={cn("text-sm font-extrabold", !reached && !next && "text-muted-foreground")}>
                    {r.bonus.at(at)}
                  </span>
                  {(reached || next) && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] leading-tight font-bold",
                        reached ? "bg-done text-white" : "bg-primary text-primary-foreground",
                      )}
                    >
                      {next
                        ? r.bonus.left(at - points)
                        : bonus.type === "perk"
                          ? r.bonus.active
                          : r.bonus.received}
                    </span>
                  )}
                </p>
                <p className={cn("text-pretty", !next && !(reached && bonus.type === "perk") && "text-muted-foreground")}>
                  {bonusText(bonus, t)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function RestaurantCard({
  player,
  tall = false,
  house = true,
}: {
  player: PlayerView;
  tall?: boolean;
  house?: boolean;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { cuisine, level, points, upgrades } = player;
  return (
    <div className="flex flex-col gap-2.5">
      <div className={cn("flex items-center gap-3", tall && "flex-col items-stretch gap-2")}>
        {house && (
          <House
            cuisine={cuisine}
            className={tall ? "aspect-[10/7] w-full rounded-xl" : "h-14 w-20 shrink-0 rounded-lg"}
          />
        )}
        <div className="min-w-0 leading-tight">
          <h3 className={cn("font-extrabold", tall && "text-lg")}>{RESTAURANTS[cuisine].name}</h3>
          <p className="text-[13px] text-muted-foreground">{r.cuisines[cuisine]}</p>
        </div>
      </div>
      <Bonuses cuisine={cuisine} level={level} points={points} />
      {upgrades.length > 0 && (
        <ul className="grid grid-cols-2 gap-1.5" aria-label={r.player.upgrades}>
          {upgrades.map((upgrade) => (
            <li key={upgrade} className="flex min-w-0">
              <UpgradeBadge upgrade={upgrade} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
