"use client";

import { CARDS, type Card, type Hand as HandType } from "@kj/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cardPaint } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { CardPlace } from "./card-scene";
import { CardSymbol, TrainCard } from "./train-card";

/** How many cards of a pile can be seen behind the top one. */
const VISIBLE_BELOW = 2;

/** Your cards, grouped by colour. Every colour keeps its place so counts are easy to find. */
export function Hand({ hand, drawnFrom }: { hand: HandType; drawnFrom: DOMRect | null }) {
  const { t } = useI18n();
  const [known, setKnown] = useState(hand);
  const [flight, setFlight] = useState<{ id: number; card: Card; from: DOMRect } | null>(null);
  if (hand !== known) {
    setKnown(hand);
    const gained = CARDS.filter((card) => hand[card] > known[card]);
    const [card] = gained;
    // Only a card that you just took yourself. More at once means that cards came back.
    if (drawnFrom && card && gained.length === 1 && hand[card] === known[card] + 1) {
      setFlight({ id: (flight?.id ?? 0) + 1, card, from: drawnFrom });
    }
  }
  const land = useCallback(() => setFlight(null), []);

  return (
    <>
      <ul className="grid grid-cols-9 gap-1 sm:gap-2" aria-label={t.game.hand}>
        {CARDS.map((card) => (
          <li key={card} title={t.colors[card]} data-hand={card} className="@container h-12">
            <Pile card={card} count={hand[card]} />
            <span className="sr-only">{t.colors[card]}</span>
          </li>
        ))}
      </ul>
      {flight && <Flight key={flight.id} card={flight.card} from={flight.from} onLand={land} />}
    </>
  );
}

function Pile({ card, count }: { card: Card; count: number }) {
  const { fill, edge, ink } = cardPaint(card);
  const number = (
    <span
      key={count}
      className={cn(
        "animate-deal leading-none font-extrabold tabular-nums @min-[5rem]:text-lg",
        count > 9 ? "text-[13px]" : "text-[15px]",
      )}
    >
      {count}
    </span>
  );
  if (count === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed text-[#8492a4] @min-[5rem]:flex-row @min-[5rem]:gap-1.5">
        <CardSymbol
          card={card}
          className="size-3.5 opacity-60 grayscale @min-[5rem]:size-4"
        />
        {number}
      </div>
    );
  }
  const below = Array.from({ length: Math.min(count - 1, VISIBLE_BELOW) }, (_, i) => i + 1);
  return (
    <div
      className="flex h-full flex-col rounded-lg border-2 border-white bg-white [--step:2px] @min-[5rem]:flex-row @min-[5rem]:[--step:3px]"
      style={{
        marginRight: `calc(var(--step) * ${below.length})`,
        boxShadow: [
          `0 0 0 1px ${edge}`,
          ...below.flatMap((n) => {
            const at = `calc(var(--step) * ${n}) calc(var(--step) * ${-n}) 0`;
            return [`${at} 0 #fff`, `${at} 1px ${edge}`];
          }),
        ].join(", "),
      }}
    >
      <span className="relative min-w-0 flex-1 overflow-hidden rounded-t-[5px] @min-[5rem]:rounded-l-[5px] @min-[5rem]:rounded-tr-none">
        <CardPlace card={card} className="absolute inset-0 size-full" />
      </span>
      <span
        className="flex h-5 shrink-0 items-center justify-center gap-0.5 rounded-b-[5px] @min-[5rem]:h-full @min-[5rem]:min-w-[46%] @min-[5rem]:gap-1 @min-[5rem]:rounded-r-[5px] @min-[5rem]:rounded-bl-none @min-[5rem]:px-1.5"
        style={{ background: fill, color: ink }}
      >
        <CardSymbol
          card={card}
          className={cn("@min-[5rem]:size-4", count > 9 ? "size-2.5" : "size-3")}
        />
        {number}
      </span>
    </div>
  );
}

/** Carries a card from the table to its place in the hand. */
function Flight({ card, from, onLand }: { card: Card; from: DOMRect; onLand: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const target = document.querySelector(`[data-hand="${card}"]`);
    if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return onLand();
    const to = target.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const animation = ref.current!.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 24}px) scale(1.25)`, opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.6)`, opacity: 0.2 },
      ],
      { duration: 480, easing: "ease-in-out", fill: "both" },
    );
    animation.onfinish = onLand;
    return () => animation.cancel();
  }, [card, from, onLand]);
  return (
    <span
      ref={ref}
      className="pointer-events-none fixed z-40"
      style={{ left: from.left, top: from.top, width: from.width }}
      data-flight={card}
    >
      <TrainCard card={card} />
    </span>
  );
}
