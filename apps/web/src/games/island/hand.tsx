import { RESOURCES, type Goods } from "@kj/game/island";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GoodsArt } from "./art/goods";
import { GoodsTile } from "./goods-row";

export function Hand({ hand }: { hand: Goods }) {
  const { t } = useI18n();
  return (
    <ul className="grid flex-1 grid-cols-5 gap-1.5 lg:max-w-120" aria-label={t.island.yourGoods}>
      {RESOURCES.map((resource) => (
        <li key={resource}>
          <GoodsTile
            resource={resource}
            className={cn("h-full px-1 py-1 lg:flex-row lg:justify-center lg:gap-1.5", hand[resource] === 0 && "opacity-45")}
          >
            <GoodsArt resource={resource} className="size-8 lg:size-11" />
            <span className="flex items-baseline gap-1 leading-tight lg:flex-col lg:gap-0">
              <span key={hand[resource]} className="animate-deal text-lg font-extrabold tabular-nums lg:text-2xl lg:leading-none">
                {hand[resource]}
              </span>
              <span className="text-[11px] font-semibold lg:text-xs">{t.island.resources[resource]}</span>
            </span>
          </GoodsTile>
        </li>
      ))}
    </ul>
  );
}
