"use client";

import type { RoomView } from "@kj/game";
import type { Card, GameView } from "@kj/game/jengges";
import { useLayoutEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { describeEvent } from "./activity";
import { DISCARD_MS, DRAW_MS, JOIN_MS, OPEN_MS, REVEAL_MS, STAGGER_MS, timingOf, type Move } from "./card-moves";
import { findCard, findClosing, findHand, findTable } from "./places";
import { CardBack, CardFace } from "./playing-card";
import type { Step } from "./use-paced-game";

const EASING = "cubic-bezier(.4,.1,.25,1)";
/** How long it takes a card to turn over. */
const TURN_MS = 320;
/** Cards that only move up to make room. */
const SLIDE_MS = 260;
/** Between the cards of a combination, and around them. */
const GAP = 6;
const PADDING = 8;
/** A card from the small hand of someone else first grows, so that you see whose it is. */
const GROWN = 0.6;
const GROW_MS = 200;
/** How much larger the closing card is while everyone looks at it, and its largest width. */
const SPOTLIGHT = 2;
const SPOTLIGHT_WIDTH = 150;

/** `open` comes from the hand, `join` from the discards, and both end in the combination. `keep` goes to the hand. */
type Part = "draw" | "discard" | "close" | "open" | "join" | "keep";

interface Flyer {
  part: Part;
  /** null for what somebody else draws, which nobody may see. */
  card: Card | null;
  /** The place in the combination. */
  slot: number;
}

function flyersOf(move: Move, game: GameView): Flyer[] {
  const own = move.player === game.you.index;
  switch (move.type) {
    case "draw":
      return [{ part: "draw", card: own ? game.you.hand.at(-1)! : null, slot: 0 }];
    case "discard":
    case "close":
      return [{ part: move.type, card: move.card, slot: 0 }];
    case "show":
      return move.combo.cards.map((card, slot) => ({ part: "open", card, slot }));
    case "take": {
      const combo = move.combo.cards.map((card, slot): Flyer => ({ part: move.cards.includes(card) ? "join" : "open", card, slot }));
      const rest = move.cards.filter((card) => !move.combo.cards.includes(card));
      return [...combo, ...rest.map((card): Flyer => ({ part: "keep", card, slot: 0 }))];
    }
  }
}

/** The top left corner and the width of a card, in pixels. */
interface Box {
  x: number;
  y: number;
  width: number;
}
interface Stop extends Box {
  at: number;
}

const ASPECT = 7 / 5;
const boxOf = ({ left, top, width }: DOMRect): Box => ({ x: left, y: top, width });
/** A card in the middle of something that has another shape. */
const centredIn = ({ left, top, width, height }: DOMRect, size = height / ASPECT): Box => ({
  x: left + (width - size) / 2,
  y: top + (height - size * ASPECT) / 2,
  width: size,
});

/**
 * The cards on their way from one place to another. They lie above the table, and the cards at their destination
 * stay hidden until they land.
 */
export function CardFlights({ room, game, step }: { room: RoomView<"jengges">; game: GameView; step: Step | null }) {
  const layer = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const { t } = useI18n();
  const me = game.you.index;
  const flyers = step ? flyersOf(step.move, game) : [];

  useLayoutEffect(() => {
    const element = layer.current;
    if (!step || !element) return;
    const { move, from } = step;
    const { player } = move;
    const own = player === me;
    const { join, keep, settle, end } = timingOf(move);
    const running: Animation[] = [];
    const animate = (target: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      running.push(target.animate(frames, options));
    };
    const hide = (target: Element | null | undefined, duration: number) => {
      if (target) animate(target, [{ opacity: 0 }, { opacity: 0 }], { duration });
    };

    const cards = [...element.querySelectorAll<HTMLElement>("[data-flyer]")];
    const full = cards[0]!.offsetWidth;
    const hand = findHand(player)?.getBoundingClientRect();
    if (!hand) return;
    const inHand = centredIn(hand, own ? full : undefined);

    // The combination first lies open on the mat, next to whoever shows it.
    const count = "combo" in move ? move.combo.cards.length : 0;
    const bounds = element.parentElement!.getBoundingClientRect();
    const width = Math.min(full, (bounds.width - 2 * PADDING - GAP * (count - 1)) / Math.max(count, 1));
    const trayWidth = count * width + (count - 1) * GAP + 2 * PADDING;
    const trayHeight = width * ASPECT + 2 * PADDING;
    const seat = own ? hand : (findHand(player)!.closest("li") ?? findHand(player)!).getBoundingClientRect();
    const trayX = Math.max(bounds.left, Math.min(bounds.right - trayWidth, seat.left + seat.width / 2 - trayWidth / 2));
    const trayY = own ? seat.top - trayHeight - GAP : seat.bottom + GAP;
    const slotOf = (slot: number): Box => ({ x: trayX + PADDING + slot * (width + GAP), y: trayY + PADDING, width });
    const settled = count > 0 ? findTable(player)?.lastElementChild : null;
    if (tray.current && count > 0) {
      Object.assign(tray.current.style, { left: `${trayX}px`, top: `${trayY}px`, width: `${trayWidth}px`, height: `${trayHeight}px` });
      const shown = { opacity: 1, transform: "none" };
      const small = { opacity: 0, transform: "scale(.9)" };
      animate(tray.current, [small, { ...shown, offset: 200 / settle }, { ...shown, offset: 1 - 120 / settle }, small], { duration: settle });
    }
    hide(settled, end);

    // The closing card stands in the middle of what can be seen of the mat.
    const top = Math.max(bounds.top, 0);
    const bottom = Math.min(bounds.bottom, innerHeight);
    const large = Math.min(full * SPOTLIGHT, SPOTLIGHT_WIDTH);
    const spotlight: Box = { x: (bounds.left + bounds.right - large) / 2, y: (top + bottom - large * ASPECT) / 2, width: large };
    if (shade.current && caption.current) {
      Object.assign(caption.current.style, { left: `${(bounds.left + bounds.right) / 2}px`, top: `${spotlight.y + large * ASPECT + 2 * GAP}px` });
      const inOut = [{ opacity: 0 }, { opacity: 1, offset: REVEAL_MS / settle }, { opacity: 1, offset: 1 - 150 / settle }, { opacity: 0 }];
      animate(shade.current, inOut, { duration: settle });
      animate(caption.current, inOut, { duration: settle });
      hide(findClosing(), end);
    }

    const pathOf = ({ part, card, slot }: Flyer): Stop[] => {
      const start = card === null ? undefined : from.cards.get(card);
      const fromHand: Stop[] = start && own
        ? [{ ...boxOf(start), at: 0 }]
        : [{ ...inHand, at: 0 }, { ...centredIn(hand, full * GROWN), at: GROW_MS }];
      const last = settled?.children[slot]?.getBoundingClientRect();
      const finish: Stop[] = [{ ...slotOf(slot), at: settle }, { ...(last ? centredIn(last, last.width) : slotOf(slot)), at: end }];
      const pile = start ? boxOf(start) : inHand;
      const target = card === null ? undefined : findCard(card)?.getBoundingClientRect();
      switch (part) {
        case "draw":
          return [{ ...(from.stock ? boxOf(from.stock) : inHand), at: 0 }, { ...(target ? boxOf(target) : inHand), at: DRAW_MS }];
        case "discard":
          return [...fromHand, { ...(target ? boxOf(target) : inHand), at: DISCARD_MS }];
        case "close": {
          const place = findClosing()?.getBoundingClientRect();
          return [...fromHand, { ...spotlight, at: REVEAL_MS }, { ...spotlight, at: settle }, { ...(place ? boxOf(place) : inHand), at: end }];
        }
        case "open": {
          const wait = slot * STAGGER_MS;
          const steps = wait > 0 ? [fromHand[0]!, ...fromHand.map((each) => ({ ...each, at: each.at + wait }))] : fromHand;
          return [...steps, { ...slotOf(slot), at: OPEN_MS + wait }, ...finish];
        }
        case "join":
          return [{ ...pile, at: 0 }, { ...pile, at: join }, { ...slotOf(slot), at: join + JOIN_MS }, ...finish];
        case "keep":
          return [{ ...pile, at: 0 }, { ...pile, at: keep }, { ...(own && target ? boxOf(target) : inHand), at: keep + JOIN_MS }];
      }
    };

    const flying = flyersOf(move, game);
    flying.forEach((flyer, i) => {
      const path = pathOf(flyer);
      const duration = path.at(-1)!.at;
      const frames = path.map(({ x, y, width, at }) => ({
        offset: at / duration,
        opacity: 1,
        transform: `translate(${x}px, ${y}px) scale(${width / full})`,
        easing: EASING,
      }));
      animate(cards[i]!, frames, { duration });
      const { part, card, slot } = flyer;
      // Your own card turns on its way to you, and the cards of the others when they leave the hand.
      const turns = card !== null && (own ? part === "draw" : part === "open" || part === "discard" || part === "close");
      if (turns) {
        const delay = part === "draw" ? DRAW_MS * 0.3 : part === "open" ? slot * STAGGER_MS : 0;
        const side = cards[i]!.firstElementChild!;
        animate(side, [{ transform: "rotateY(180deg)" }, { transform: "none" }], { delay, duration: TURN_MS, fill: "backwards" });
      }
      if (part === "close") {
        // Nutup: it ends face down.
        const side = cards[i]!.firstElementChild!;
        animate(side, [{ transform: "none" }, { transform: "rotateY(180deg)" }], { delay: settle + 80, duration: TURN_MS, fill: "forwards" });
      }
      const lands = part === "discard" || (own && (part === "draw" || part === "keep"));
      if (lands && card !== null) hide(findCard(card)?.closest("li"), duration);
    });

    // The cards that stay make room, and do not jump.
    const moving = new Set(flying.map(({ card }) => card));
    for (const [card, before] of from.cards) {
      const place = moving.has(card) ? null : findCard(card);
      if (!place) continue;
      const now = place.getBoundingClientRect();
      const x = before.left - now.left;
      const y = before.top - now.top;
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      animate(place.closest("li")!, [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: SLIDE_MS, easing: EASING });
    }
    return () => running.forEach((animation) => animation.cancel());
    // `step` and `game` always change together.
  }, [step, game, me]);

  if (!step) return null;
  const color = playerLine(room.seats[step.move.player]!.color);
  return (
    <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-20">
      {step.move.type === "close" && (
        <>
          <div ref={shade} className="absolute inset-0 bg-black/45 opacity-0" />
          <p
            ref={caption}
            className="absolute w-max max-w-[90vw] -translate-x-1/2 rounded-full border-3 bg-card px-4 py-1.5 text-center text-base font-extrabold text-card-foreground opacity-0 shadow-lg"
            style={{ borderColor: color }}
          >
            {describeEvent(step.move, room.seats, t)}
          </p>
        </>
      )}
      {"combo" in step.move && (
        <div ref={tray} className="absolute rounded-xl border-3 bg-card/95 opacity-0 shadow-lg" style={{ borderColor: color }} />
      )}
      {flyers.map(({ part, card }, i) => (
        <div
          key={`${step.move.seq} ${card ?? i}`}
          data-flyer
          className={cn(
            "absolute top-0 left-0 w-(--face) origin-top-left opacity-0 perspective-[40rem]",
            // What comes from the discards passes over the cards that are already open.
            (part === "join" || part === "keep") && "z-1",
          )}
        >
          <div className="relative rounded-[9%] transform-3d" style={{ boxShadow: `0 0 0 3px ${color}, 0 8px 18px #0006` }}>
            {card === null ? (
              <CardBack />
            ) : (
              <>
                <CardFace card={card} className="backface-hidden" />
                <CardBack className="absolute inset-0 rotate-y-180 backface-hidden" />
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
