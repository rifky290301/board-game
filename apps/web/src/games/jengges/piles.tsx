"use client";

import type { GameView, TakeOption } from "@kj/game/jengges";
import { useLayoutEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { DrawHint } from "./draw-hint";
import { cardPlace, closingPlace, pilesPlace, stockPlace } from "./places";
import { CardBack, CardFace } from "./playing-card";

interface PilesProps {
  game: GameView;
  /** How each number of discards can be taken now, as options[count]. */
  options: TakeOption[][];
  /** How many discards the player is about to take. */
  taking: number | null;
  /** null when you cannot draw now. */
  onDraw: (() => void) | null;
  onTake: (count: number) => void;
}

/** The closed pile and the discards in the middle of the mat. */
export function Piles({ onDraw, ...discards }: PilesProps) {
  const { game } = discards;
  const s = useI18n().t.jengges.screen;
  return (
    <div {...pilesPlace} className="flex items-start justify-center gap-4 sm:gap-7">
      <div className="flex shrink-0 flex-col items-center gap-1">
        <button
          {...stockPlace}
          type="button"
          disabled={!onDraw}
          onClick={onDraw ?? undefined}
          aria-label={s.drawStock(game.stockCount)}
          className={cn(
            "relative rounded-[9%] outline-none focus-visible:ring-4 focus-visible:ring-ring",
            onDraw && "ring-4 ring-aura transition-transform hover:-translate-y-1",
          )}
        >
          {game.stockCount > 2 && <CardBack className="absolute top-1 left-1" />}
          <CardBack className="relative" />
          {onDraw && discards.taking === null && <DrawHint key={game.turn} />}
        </button>
        <PileLabel title={s.stock} detail={s.stockLeft(game.stockCount)} />
      </div>
      <Discards {...discards} />
    </div>
  );
}

function PileLabel({ title, detail }: { title: string; detail?: string }) {
  return (
    <p className="text-center text-xs leading-tight font-bold">
      {title}
      {detail && <span className="block font-semibold opacity-75">{detail}</span>}
    </p>
  );
}

function Discards({ game, options, taking, onTake }: Omit<PilesProps, "onDraw">) {
  const { t } = useI18n();
  const s = t.jengges.screen;
  const { pile, takeLimit } = game;
  const list = useRef<HTMLOListElement>(null);
  const size = pile.length;
  /** The card that closed the round lies on top, face down. */
  const closed = game.outcome !== null && game.outcome.card !== null;
  // The newest discards are on the right, and matter most.
  useLayoutEffect(() => {
    list.current?.scrollTo({ left: list.current.scrollWidth });
  }, [size, closed]);

  return (
    <div className="flex min-w-0 flex-col items-center gap-1">
      {size === 0 && !closed ? (
        <p className="grid aspect-5/7 w-(--face) place-items-center rounded-[9%] border-2 border-dashed border-current p-1 text-center text-[11px] leading-tight font-semibold opacity-60">
          {s.pileEmpty}
        </p>
      ) : (
        <ol ref={list} className="no-scrollbar -my-2 flex max-w-full overflow-x-auto px-1.5 py-2">
          {pile.map((card, i) => {
            const count = size - i;
            const within = count <= takeLimit;
            const open = (options[count]?.length ?? 0) > 0;
            const chosen = taking !== null && count <= taking;
            return (
              <li
                key={card}
                // Older discards only show their corner. Each card lies on top of the one before it.
                className={cn(
                  "relative shrink-0",
                  i > 0 && (count < takeLimit ? "-ml-[calc(var(--face)*0.45)]" : "-ml-[calc(var(--face)*0.68)]"),
                )}
              >
                <button
                  {...cardPlace(card)}
                  type="button"
                  disabled={!open}
                  aria-pressed={taking === count}
                  aria-label={open ? s.takeCards(count, t.jengges.cardName(card)) : t.jengges.cardName(card)}
                  onClick={() => onTake(count)}
                  className={cn(
                    "block rounded-[9%] transition-transform outline-none focus-visible:ring-4 focus-visible:ring-ring",
                    open && "ring-3 ring-aura hover:-translate-y-1",
                    chosen && "-translate-y-1.5 ring-3 ring-primary",
                  )}
                >
                  <CardFace card={card} className={cn(!within && "brightness-90")} />
                </button>
              </li>
            );
          })}
          {closed && (
            <li {...closingPlace} className={cn("relative shrink-0", size > 0 && "-ml-[calc(var(--face)*0.45)]")}>
              <CardBack />
            </li>
          )}
        </ol>
      )}
      <PileLabel title={s.pile} detail={size > 0 ? s.stockLeft(size) : undefined} />
    </div>
  );
}
