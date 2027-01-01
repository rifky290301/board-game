"use client";

import { RESOURCES, type Goods, type Resource } from "@kj/game/island";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { GoodsArt } from "./art/goods";
import { GoodsPicture } from "./goods-picture";

/** How many cards at most show below the first one. */
const MOST_BELOW = 3;

export function Hand({ hand }: { hand: Goods }) {
  const { t } = useI18n();
  return (
    <ul className="grid flex-1 grid-cols-5 gap-2 lg:max-w-136 xl:gap-3.5" aria-label={t.island.yourGoods}>
      {RESOURCES.map((resource) => (
        <li key={resource}>
          <GoodsPile resource={resource} count={hand[resource]} />
        </li>
      ))}
    </ul>
  );
}

/** A pile of cards of one kind. What is new floats up from it. */
function GoodsPile({ resource, count }: { resource: Resource; count: number }) {
  const { t } = useI18n();
  const name = t.island.resources[resource];
  const [last, setLast] = useState({ count, gain: 0, change: 0 });
  if (last.count !== count) setLast({ count, gain: count - last.count, change: last.change + 1 });

  const label = (
    <span className="flex h-6 items-baseline justify-center gap-1 leading-6 lg:h-8 lg:leading-8">
      <span className="text-lg font-extrabold tabular-nums xl:text-2xl">{count}</span>{" "}
      <span className="text-[11px] font-bold xl:text-[13px]">{name}</span>
    </span>
  );
  return (
    <div className="relative h-21 [--step:1.5px] lg:h-29 lg:[--step:3px]">
      {count === 0 ? (
        <span className="flex h-full flex-col rounded-lg border-2 border-dashed border-[#fff6e0]/45 bg-black/12 text-[#fff6e0]">
          <span className="grid min-h-0 flex-1 place-items-center">
            <GoodsArt resource={resource} className="size-9 opacity-40 grayscale lg:size-12" />
          </span>
          {label}
        </span>
      ) : (
        <>
          {Array.from({ length: Math.min(count - 1, MOST_BELOW) }, (_, i) => Math.min(count - 1, MOST_BELOW) - i).map((depth) => (
            <span
              key={depth}
              aria-hidden
              className="absolute inset-0 rounded-lg border border-[#b98a55] bg-[#f3e2bf]"
              style={{ transform: `translate(calc(var(--step) * ${depth}), calc(var(--step) * ${-depth}))` }}
            />
          ))}
          <span
            key={last.change}
            className="relative flex h-full animate-deal flex-col overflow-hidden rounded-lg border-2 border-[#fff6e0] bg-[#fff6e0] text-[#4b2f1a] shadow-[0_2px_6px_rgb(30_15_5/0.45)]"
          >
            <GoodsPicture resource={resource} className="min-h-0 w-full flex-1 rounded-t-[5px]" />
            {label}
          </span>
        </>
      )}
      {last.gain > 0 && (
        <span
          key={`gain-${last.change}`}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-4 z-10 flex animate-out justify-center fade-out fill-mode-forwards delay-1800 duration-500"
        >
          <span className="animate-in rounded-full border-2 border-[#fff6e0] bg-[#1b7434] px-2 text-sm leading-6 font-extrabold text-white shadow-md duration-300 zoom-in-50 slide-in-from-bottom-8 lg:text-base">
            +{last.gain}
          </span>
        </span>
      )}
    </div>
  );
}
