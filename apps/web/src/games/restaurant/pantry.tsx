"use client";

import type { Ingredient } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { grouped, usedFor, type Order } from "./table";
import { Tile } from "./tile";

/** Your ingredients. The signs show which recipe each of them is for. */
export function Pantry({ pantry, orders }: { pantry: Ingredient[]; orders: Order[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
  if (pantry.length === 0) {
    return (
      <p className="grid min-h-15 flex-1 place-items-center text-sm font-semibold text-[#fff6e0]">
        {r.screen.pantryEmpty}
      </p>
    );
  }
  return (
    <ul
      className="relative -m-1.5 flex min-w-0 flex-1 gap-1.5 overflow-x-auto p-1.5 lg:gap-2"
      aria-label={r.screen.pantry}
    >
      {grouped(pantry).map(({ item, count }) => (
        // A new number makes the tile come in again, so that you notice what you got.
        <li key={`${item}-${count}`} className="flex w-15 shrink-0 animate-deal tall:lg:w-18">
          <Tile
            item={item}
            count={count}
            marks={usedFor(orders, item)}
            className="shadow-[0_2px_5px_rgb(30_15_5/0.45)]"
          />
          {count > 1 && <span className="sr-only">× {count}</span>}
        </li>
      ))}
    </ul>
  );
}
