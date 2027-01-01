import { RESOURCES, type Goods, type Resource } from "@kj/game/island";
import { MinusIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GOODS_COLORS, GoodsArt } from "./art/goods";
import { GoodsPicture } from "./goods-picture";

/** Goods as small pictures with their number. */
export function GoodsList({ goods, className }: { goods: Goods; className?: string }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-1.5", className)}>
      <span className="sr-only">{t.island.list(goods)}</span>
      {RESOURCES.filter((resource) => goods[resource] > 0).map((resource) => (
        <span key={resource} className="inline-flex items-center font-extrabold tabular-nums" aria-hidden>
          {goods[resource]}
          <GoodsArt resource={resource} className="size-[1.5em]" />
        </span>
      ))}
    </span>
  );
}

/** A tile for one kind of goods, in the colour of that kind. */
export function GoodsTile({
  resource,
  className,
  children,
}: {
  resource: Resource;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn("relative flex flex-col items-center rounded-lg border-2 bg-card", className)}
      style={{
        borderColor: GOODS_COLORS[resource],
        background: `color-mix(in oklab, ${GOODS_COLORS[resource]} 16%, var(--card))`,
      }}
    >
      {children}
    </span>
  );
}

/** Lets the player put together a number of goods. */
export function GoodsPicker({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: Goods;
  max: Goods;
  onChange: (goods: Goods) => void;
}) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={label} className="grid grid-cols-5 gap-1.5">
      {RESOURCES.map((resource) => {
        const name = t.island.resources[resource];
        const count = value[resource];
        const change = (by: number) => onChange({ ...value, [resource]: count + by });
        const button =
          "grid h-10 w-full place-items-center outline-none hover:bg-black/8 focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-25 dark:hover:bg-white/10";
        return (
          <GoodsTile key={resource} resource={resource} className="overflow-hidden">
            <button
              type="button"
              className={button}
              disabled={count >= max[resource]}
              aria-label={t.island.more(name)}
              onClick={() => change(1)}
            >
              <PlusIcon className="size-4" />
            </button>
            <GoodsPicture resource={resource} className="h-12 w-full" />
            <span className="text-lg leading-6 font-extrabold tabular-nums" aria-label={`${count} ${name}`}>
              {count}
            </span>
            <button
              type="button"
              className={button}
              disabled={count === 0}
              aria-label={t.island.less(name)}
              onClick={() => change(-1)}
            >
              <MinusIcon className="size-4" />
            </button>
          </GoodsTile>
        );
      })}
    </div>
  );
}
