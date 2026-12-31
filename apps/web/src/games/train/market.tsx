"use client";

import type { GameView } from "@kj/game/train";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CardBack, TrainCard } from "./train-card";

/** The five face-up cards and the deck. */
export function Market({
  view,
  canDraw,
  onDrawMarket,
  onDrawDeck,
  className,
}: {
  view: GameView;
  canDraw: boolean;
  /** `from` is where the card lies on the screen. */
  onDrawMarket: (index: number, from: DOMRect) => void;
  onDrawDeck: (from: DOMRect) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const slot =
    "relative rounded-lg outline-none transition enabled:hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring";
  return (
    <div className={cn("grid grid-cols-6 gap-1.5 lg:grid-cols-3 lg:gap-2", className)}>
      {view.market.map((card, index) => {
        if (!card) {
          return (
            <span
              key={index}
              className="grid aspect-[3/2] place-items-center rounded-md border-2 border-dashed text-[10px] text-muted-foreground"
            >
              {t.train.game.marketEmpty}
            </span>
          );
        }
        const allowed = canDraw && !(card === "loco" && view.drewCard);
        return (
          <button
            key={index}
            type="button"
            disabled={!allowed}
            onClick={(event) => onDrawMarket(index, event.currentTarget.getBoundingClientRect())}
            aria-label={t.train.game.marketLabel(t.train.colors[card])}
            title={t.train.colors[card]}
            className={cn(slot, canDraw && !allowed && "opacity-35")}
          >
            {/* The key restarts the animation when a new card lands here. */}
            <TrainCard
              key={`${card}-${lastDraw(view, index)}`}
              card={card}
              shine
              className="animate-deal"
            />
          </button>
        );
      })}
      <button
        type="button"
        disabled={!canDraw || view.drawableCount === 0}
        onClick={(event) => onDrawDeck(event.currentTarget.getBoundingClientRect())}
        aria-label={t.train.game.deckLabel(view.drawableCount)}
        title={t.train.game.deck}
        className={slot}
      >
        <CardBack className={cn(view.drawableCount === 0 && "opacity-35")} />
        <span className="absolute right-1.5 bottom-1.5 rounded bg-primary px-1 text-[10px] leading-4 font-bold text-primary-foreground tabular-nums">
          {view.drawableCount}
        </span>
      </button>
    </div>
  );
}

/** Changes whenever this kind of card was last taken, so replacements animate. */
function lastDraw(view: GameView, index: number): number {
  const card = view.market[index];
  return (
    view.log.findLast((e) => e.type === "marketReset" || (e.type === "drawMarket" && e.card === card))
      ?.seq ?? 0
  );
}
