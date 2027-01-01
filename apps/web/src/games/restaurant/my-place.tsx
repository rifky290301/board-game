"use client";

import {
  CHEFS,
  LEVELS,
  RESTAURANTS,
  type Bonus,
  type Chef,
  type Cuisine,
  type PlayerView,
} from "@kj/game/restaurant";
import { CheckIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { cn } from "@/lib/utils";
import { ChefPortrait } from "./art/chefs";
import { House } from "./art/houses";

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

/** A chef and what they can do. */
export function ChefCard({ chef, children }: { chef: Chef; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-3">
      <ChefPortrait chef={chef} className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 leading-snug">
        <h3 className="font-extrabold">{CHEFS[chef]}</h3>
        <p className="text-[13px] text-pretty">{t.restaurant.powers[chef]}</p>
        {children}
      </div>
    </div>
  );
}

/** What a restaurant gets along the way, and what it already has. */
export function Bonuses({ cuisine, level }: { cuisine: Cuisine; level: number }) {
  const { t } = useI18n();
  const r = t.restaurant;
  return (
    <div>
    <h4 className="mb-1.5 text-[13px] text-muted-foreground">{r.bonus.title}</h4>
    <ol className="flex flex-col gap-1 text-[13px] leading-snug">
      {RESTAURANTS[cuisine].levels.map((bonus, i) => {
        const reached = i < level;
        return (
          <li key={i} className="flex gap-2">
            <span
              className={cn(
                "grid h-5 w-7 shrink-0 place-items-center rounded-md text-xs font-extrabold tabular-nums",
                reached ? "bg-done text-white" : "bg-input/45",
              )}
              title={r.bonus.at(LEVELS[i]!)}
            >
              {reached ? <CheckIcon className="size-3.5" strokeWidth={3.5} aria-hidden /> : LEVELS[i]}
              <span className="sr-only">{r.bonus.at(LEVELS[i]!)}</span>
            </span>
            <span className={cn(reached && bonus.type !== "perk" && "text-muted-foreground")}>
              {bonusText(bonus, t)}
            </span>
          </li>
        );
      })}
    </ol>
    </div>
  );
}

export function RestaurantCard({ player, tall = false }: { player: PlayerView; tall?: boolean }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { cuisine, level, upgrades } = player;
  return (
    <div className="flex flex-col gap-2.5">
      <div className={cn("flex items-center gap-3", tall && "flex-col items-stretch gap-2")}>
        <House
          cuisine={cuisine}
          className={tall ? "aspect-[10/7] w-full rounded-xl" : "h-14 w-20 shrink-0 rounded-lg"}
        />
        <div className="min-w-0 leading-tight">
          <h3 className={cn("font-extrabold", tall && "text-lg")}>{RESTAURANTS[cuisine].name}</h3>
          <p className="text-[13px] text-muted-foreground">{r.cuisines[cuisine]}</p>
        </div>
      </div>
      <Bonuses cuisine={cuisine} level={level} />
      {upgrades.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={r.player.upgrades}>
          {upgrades.map((upgrade) => (
            <li
              key={upgrade}
              className="rounded-md bg-muted px-2 py-1 text-xs font-bold"
              title={r.upgrades[upgrade][1]}
            >
              {r.upgrades[upgrade][0]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
