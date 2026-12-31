"use client";

import { CARDS, type Card, type Hand as HandType } from "@kj/game/train";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CardEdge, CardSymbol, TrainCard } from "./train-card";

/** How many cards of a pile can be seen behind the top one. */
const VISIBLE_BELOW = 2;

/**
 * Your cards, grouped by colour and always in the same order. Colours that you do not have
 * keep their place where there is room, and make way for larger cards where there is not.
 */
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
      <div className="@container">
        <ul
          className="flex h-12 items-end justify-center gap-1.5 sm:h-16 sm:gap-2.5 @min-[40rem]:h-auto @min-[40rem]:pt-3"
          aria-label={t.train.game.hand}
        >
          {CARDS.map((card) => (
            <li
              key={card}
              title={t.train.colors[card]}
              data-hand={card}
              className={cn(
                "@container max-w-14 min-w-0 flex-1 sm:max-w-20 lg:max-w-[min(8rem,14dvh)]",
                hand[card] === 0 && "hidden @min-[40rem]:block",
              )}
            >
              <span className="sr-only">
                {hand[card]} {t.train.colors[card]}
              </span>
              <Pile card={card} count={hand[card]} />
            </li>
          ))}
        </ul>
      </div>
      {flight && <Flight key={flight.id} card={flight.card} from={flight.from} onLand={land} />}
    </>
  );
}

function Pile({ card, count }: { card: Card; count: number }) {
  if (count === 0) {
    return (
      <div className="grid aspect-[3/2] place-items-center rounded-lg border-2 border-dashed text-[#8492a4]">
        <CardSymbol card={card} className="size-4 opacity-60 grayscale @min-[6rem]:size-6" />
      </div>
    );
  }
  const below = Math.min(count - 1, VISIBLE_BELOW);
  return (
    <div className="relative [--step:2px] @min-[4rem]:[--step:3px] @min-[6rem]:[--step:4px]">
      {/* The lowest card first, so that each one covers the card below it. */}
      {Array.from({ length: below }, (_, i) => below - i).map((n) => (
        <CardEdge
          key={n}
          card={card}
          className="absolute inset-0"
          style={{ translate: `calc(var(--step) * ${n}) calc(var(--step) * ${-n})` }}
        />
      ))}
      <TrainCard card={card} shine />
      {count > 1 && (
        <span
          key={count}
          className="absolute -top-2 -right-1.5 grid h-4 min-w-4 animate-deal place-items-center rounded-full bg-primary px-0.75 text-[10px] leading-none font-extrabold text-primary-foreground tabular-nums ring-[1.5px] ring-white @min-[3rem]:h-4.5 @min-[3rem]:min-w-4.5 @min-[3rem]:text-[11px] @min-[4rem]:-top-2.5 @min-[4rem]:-right-2.5 @min-[4rem]:h-5.5 @min-[4rem]:min-w-5.5 @min-[4rem]:px-1 @min-[4rem]:text-[13px] @min-[4rem]:ring-2 @min-[6rem]:-top-3 @min-[6rem]:-right-3 @min-[6rem]:h-7 @min-[6rem]:min-w-7 @min-[6rem]:px-1.5 @min-[6rem]:text-base"
          data-count
          aria-hidden
        >
          {count}
        </span>
      )}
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
        { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})`, opacity: 1 },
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
