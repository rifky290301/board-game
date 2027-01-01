"use client";

import { COSTS, goods, missing, RESOURCES, type Goods, type Piece, type Resource } from "@kj/game/island";
import { CheckIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GoodsArt } from "./art/goods";

/** With teamwork: shows which goods the neighbours pay for. Tap another one to change it. */
export function HelpPicker({
  piece,
  hand,
  help,
  onChange,
}: {
  piece: Piece;
  hand: Goods;
  help: Goods;
  onChange: (help: Goods) => void;
}) {
  const { t } = useI18n();
  const r = t.island;
  const price = COSTS[piece];
  // What the player does not have cannot be paid in another way.
  const fixed = missing(hand, price);
  const swapFor = (resource: Resource) => RESOURCES.find((each) => each !== resource && help[each] > fixed[each]);
  const parts = RESOURCES.flatMap((resource) =>
    Array.from({ length: price[resource] }, (_, i) => ({ resource, helped: i < help[resource], key: `${resource}${i}` })),
  );
  const choose = (resource: Resource) => {
    const other = swapFor(resource);
    if (other) onChange(goods({ ...help, [other]: help[other] - 1, [resource]: help[resource] + 1 }));
  };
  return (
    <section className="absolute inset-x-2 top-2 z-10 mx-auto flex w-fit max-w-full animate-deal flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-xl border-2 border-primary bg-card px-3 py-2 shadow-lg">
      <h2 className="text-sm font-extrabold">{r.help.title}</h2>
      <div className="flex gap-1.5">
        {parts.map(({ resource, helped, key }) => (
          <button
            key={key}
            type="button"
            disabled={helped || !swapFor(resource)}
            aria-pressed={helped}
            aria-label={helped ? r.help.paid(r.resources[resource]) : r.help.choose(r.resources[resource])}
            onClick={() => choose(resource)}
            className={cn(
              "relative grid size-10 place-items-center rounded-lg border-2 outline-none enabled:hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring",
              helped ? "border-[#1b7434] bg-[#1b7434]/15" : "border-dashed border-input",
            )}
          >
            <GoodsArt resource={resource} className="size-7" />
            {helped && (
              <span className="absolute -top-1.5 -right-1.5 grid size-4.5 place-items-center rounded-full bg-[#1b7434] text-white">
                <CheckIcon className="size-3" strokeWidth={3.5} />
              </span>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
