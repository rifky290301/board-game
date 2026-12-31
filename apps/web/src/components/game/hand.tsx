"use client";

import { CARDS, type Hand as HandType } from "@kj/game";
import { useI18n } from "@/lib/i18n";
import { cardPaint } from "@/lib/palette";
import { CardSymbol } from "./train-card";

/** Your cards, grouped by colour. Every colour keeps its place so counts are easy to find. */
export function Hand({ hand }: { hand: HandType }) {
  const { t } = useI18n();
  return (
    <ul className="grid grid-cols-9 gap-1 sm:gap-1.5" aria-label={t.game.hand}>
      {CARDS.map((card) => {
        const count = hand[card];
        const paint = cardPaint(card);
        return (
          <li
            key={card}
            title={t.colors[card]}
            className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-md border-2 sm:flex-row sm:gap-1.5"
            style={
              count > 0
                ? { background: paint.fill, borderColor: paint.edge, color: paint.ink }
                : { borderColor: "var(--border)", color: "#9aa7b8" }
            }
          >
            <CardSymbol
              card={card}
              className={count > 0 ? "size-3.5 sm:size-4" : "size-3.5 opacity-60 grayscale sm:size-4"}
            />
            <span
              key={count}
              className="animate-deal text-base leading-none font-extrabold tabular-nums sm:text-lg"
            >
              {count}
            </span>
            <span className="sr-only">{t.colors[card]}</span>
          </li>
        );
      })}
    </ul>
  );
}
