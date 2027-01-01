import type { Card, GameView, LogEntry } from "@kj/game/jengges";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/** From a hand to the discards. */
export const FLIGHT_MS = 650;
/** Your own card is already large and you know where it is, so it does not have to draw attention first. */
export const OWN_FLIGHT_MS = 420;
const EASING = "cubic-bezier(.3,.7,.3,1)";

/** Where your card lay when you discarded it, because it has left your hand by the time that it flies. */
export interface Thrown {
  card: Card;
  from: DOMRect;
}

/** Marks the element that the discards of this player come from. */
export const handOf = (player: number) => ({ "data-hand": player });

type DiscardEvent = Extract<LogEntry, { type: "discard" }>;

/**
 * Lets a discard fly to the pile from whoever plays it. `list` holds the pile with the newest card last, and
 * `flyer` is the card that is seen on the way, while the one in the pile stays hidden.
 */
export function useDiscardFlight(game: GameView, list: RefObject<HTMLElement | null>, thrown: RefObject<Thrown | null>) {
  const last = game.log.findLast((event): event is DiscardEvent => event.type === "discard");
  const seq = last?.seq ?? 0;
  // What was there when the table appeared does not fly.
  const [landed, setLanded] = useState(seq);
  const flight = last && seq > landed && last.card === game.pile.at(-1) ? last : null;
  const flyer = useRef<HTMLDivElement>(null);

  const card = flight?.card;
  const player = flight?.player;
  useLayoutEffect(() => {
    const element = flyer.current;
    const place = list.current?.lastElementChild;
    if (card === undefined || !element || !place) return;
    const to = place.getBoundingClientRect();
    Object.assign(element.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px` });

    const own = thrown.current?.card === card ? thrown.current.from : undefined;
    const from = own ?? document.querySelector(`[data-hand="${player}"]`)?.getBoundingClientRect() ?? to;
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    const size = Math.min(1, Math.max(0.2, from.height / to.height));
    const small = size < 0.9;
    const start = (scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;
    const frames: Keyframe[] = [{ transform: start(size) }, { transform: "none" }];
    // A small card first grows where it is, so that you see whose it is before it goes.
    if (small) frames.splice(1, 0, { transform: start(Math.max(size, 0.6)), offset: 0.3, easing: EASING });

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = calm ? 1 : small ? FLIGHT_MS : OWN_FLIGHT_MS;
    const animation = element.animate(frames, { duration, easing: small ? "linear" : EASING, fill: "both" });
    animation.onfinish = () => setLanded(seq);
    return () => animation.cancel();
  }, [card, player, seq, list, thrown]);

  return { flight, flyer };
}
