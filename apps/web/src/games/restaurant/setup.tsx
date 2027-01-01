"use client";

import { CHEF_IDS, CHEFS, CUISINES, RESTAURANTS } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { ChefPortrait } from "./art/chefs";
import { House } from "./art/houses";

/** Everyone you can be: one of these restaurants, with one of these chefs. */
export function Showcase() {
  const { t } = useI18n();
  const r = t.restaurant;
  return (
    <div className="flex h-full overflow-y-auto p-4 lg:p-6">
      <div className="m-auto flex w-full max-w-5xl flex-col gap-4 lg:gap-6">
        <ul className="grid grid-cols-2 gap-2.5 xl:grid-cols-4 xl:gap-4">
          {CUISINES.map((cuisine) => (
            <li key={cuisine} className="overflow-hidden rounded-xl bg-card">
              <House cuisine={cuisine} className="aspect-[10/7] w-full" />
              <div className="px-2.5 py-2 leading-tight">
                <p className="text-[15px] font-extrabold">{RESTAURANTS[cuisine].name}</p>
                <p className="text-[13px] text-muted-foreground">{r.cuisines[cuisine]}</p>
              </div>
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 xl:gap-4">
          {CHEF_IDS.map((chef) => (
            <li key={chef} title={r.powers[chef]} className="text-center">
              <ChefPortrait chef={chef} className="w-full rounded-xl" />
              <p className="mt-1 text-xs leading-tight font-bold sm:text-[13px]">{CHEFS[chef]}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
