import { COSTS, PIECES, plus, RESOURCES, suggestHelp, type Goods, type Piece } from "@kj/game/island";
import { ArrowLeftRightIcon, FlagIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GoodsArt } from "./art/goods";
import { PieceArt } from "./art/pieces";
import { Die } from "./dice";

/** What you can do in your turn, as a row of cards. */
export function Actions({
  color,
  hand,
  helping,
  buildable,
  building,
  canTrade,
  beforeRoll,
  canRoll,
  canEnd,
  onBuild,
  onTrade,
  onRoll,
  onEnd,
}: {
  color: string;
  hand: Goods;
  /** Whether the neighbours pay for a part of the next building. */
  helping: boolean;
  /** What the player can pay for and has a place for. */
  buildable: readonly Piece[];
  /** What the player is choosing a place for. */
  building: Piece | null;
  canTrade: boolean;
  /** Whether the turn still has to start with the dice. */
  beforeRoll: boolean;
  /** False while the dice are rolling. */
  canRoll: boolean;
  canEnd: boolean;
  onBuild: (piece: Piece) => void;
  onTrade: () => void;
  onRoll: () => void;
  onEnd: () => void;
}) {
  const { t } = useI18n();
  const r = t.island;
  return (
    <div className="grid grid-cols-5 gap-2 lg:max-w-140 lg:flex-1">
      {PIECES.map((piece) => (
        <ActionCard
          key={piece}
          disabled={!buildable.includes(piece)}
          aria-pressed={building === piece}
          aria-label={r.buildLabel(r.pieces[piece], r.list(COSTS[piece]))}
          onClick={() => onBuild(piece)}
          // Drawn like a building plan.
          className="border-[#dbe8fb] bg-[#234f86] bg-[linear-gradient(#ffffff1c_1px,transparent_1px),linear-gradient(90deg,#ffffff1c_1px,transparent_1px)] bg-size-[9px_9px] pb-1 text-white disabled:border-[#8fa3bf] disabled:bg-[#33455f]"
        >
          <PieceArt piece={piece} color={color} className="min-h-0 w-full flex-1 group-disabled:opacity-45 group-disabled:grayscale" />
          <span className="text-xs leading-tight font-bold xl:text-sm">{r.pieces[piece]}</span>
          <Price piece={piece} hand={helping ? plus(hand, suggestHelp(hand, COSTS[piece])) : hand} />
        </ActionCard>
      ))}
      <ActionCard disabled={!canTrade} onClick={onTrade} className="border-[#fff6e0] bg-[#fff6e0] pb-1.5 text-[#4b2f1a] disabled:brightness-75 disabled:saturate-50">
        <span className="awning h-3.5 w-full shrink-0 [--awning:#d9482f]" aria-hidden />
        <span className="flex min-h-0 flex-1 items-center justify-center" aria-hidden>
          <GoodsArt resource="rice" className="size-5 xl:size-9" />
          <ArrowLeftRightIcon className="size-3.5 xl:size-4.5" />
          <GoodsArt resource="brick" className="size-5 xl:size-9" />
        </span>
        <span className="text-xs leading-tight font-bold xl:text-sm">{r.trade.button}</span>
      </ActionCard>
      <ActionCard
        disabled={beforeRoll ? !canRoll : !canEnd}
        onClick={beforeRoll ? onRoll : onEnd}
        className="border-[#ffe2a3] bg-[#ffb020] pb-1.5 text-[#3a2410] disabled:brightness-75 disabled:saturate-50"
      >
        <span className="flex min-h-0 flex-1 items-center justify-center gap-0.5" aria-hidden>
          {beforeRoll ? (
            <>
              <Die value={5} className="size-6 -rotate-12 xl:size-9" />
              <Die value={3} className="size-6 rotate-10 xl:size-9" />
            </>
          ) : (
            <FlagIcon className="size-7 fill-current xl:size-9" />
          )}
        </span>
        <span className="px-0.5 text-xs leading-tight font-extrabold xl:text-sm">{beforeRoll ? r.roll : r.endTurn}</span>
      </ActionCard>
    </div>
  );
}

function ActionCard({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "group flex h-21 min-w-0 flex-col items-center overflow-hidden rounded-lg border-2 text-center shadow-[0_2px_6px_rgb(30_15_5/0.45)] transition-[translate,filter] outline-none lg:h-29",
        "enabled:hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring",
        "aria-pressed:-translate-y-1 aria-pressed:border-[#ffb020] aria-pressed:ring-3 aria-pressed:ring-[#ffb020]",
        className,
      )}
      {...props}
    />
  );
}

/** Every single thing that it takes. What the player still misses is only an empty ring. */
function Price({ piece, hand }: { piece: Piece; hand: Goods }) {
  const parts = RESOURCES.flatMap((resource) =>
    Array.from({ length: COSTS[piece][resource] }, (_, i) => ({ resource, owned: hand[resource] > i, key: `${resource}${i}` })),
  );
  const many = parts.length > 4;
  return (
    <span className="mt-0.5 flex justify-center gap-px xl:gap-0.5" aria-hidden>
      {parts.map(({ resource, owned, key }) => (
        <span
          key={key}
          className={cn(
            "grid place-items-center rounded-full",
            many ? "size-[min(0.75rem,2.9vw)] xl:size-4.25" : "size-[min(0.875rem,3.6vw)] xl:size-5",
            owned ? "bg-[#fff6e0]" : "outline-1 -outline-offset-1 outline-white/80 outline-dashed",
          )}
        >
          <GoodsArt resource={resource} className={cn("size-[86%]", !owned && "opacity-50 grayscale")} />
        </span>
      ))}
    </span>
  );
}
