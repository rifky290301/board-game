"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/jengges";
import { useLayoutEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { describeEvent } from "./activity";
import { DEAL_MS, dealTiming, RIFFLES, SHUFFLE_MS, type Deal } from "./card-moves";
import { animator, ASPECT, boxOf, centredIn, EASING, GAP, placeIn, TURN_MS, type Box } from "./flight";
import { FlyingCard } from "./flying-card";
import { groupHand } from "./moves";
import { findHand, findPiles, findStock } from "./places";
import { CardBack } from "./playing-card";

/** As many as it takes to look like a pile that is split and pushed together again. */
const PACKETS = 10;
/** The pile is a little larger while it is shuffled. */
const LARGE = 1.25;
const LARGE_WIDTH = 104;

/** The start of a round: the pile is shuffled, and everyone gets their cards one by one. */
export function DealFlight({ room, game, deal }: { room: RoomView<"jengges">; game: GameView; deal: Deal }) {
  const layer = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const { t } = useI18n();
  const me = game.you.index;
  const count = game.players.length;
  const { starter } = deal;
  // Your own cards in the order in which they lie in your hand.
  const mine = groupHand(game.you.hand).flatMap(({ cards }) => cards);
  const dealt = Array.from({ length: count * game.handSize }, (_, i) => ({
    player: (starter + i) % count,
    card: (starter + i) % count === me ? mine[Math.floor(i / count)]! : null,
  }));

  useLayoutEffect(() => {
    const element = layer.current!;
    const pile = deck.current!;
    const stock = findStock()?.getBoundingClientRect();
    if (!stock) return;
    const { animate, hide, stop } = animator();
    const { interval, settle, end } = dealTiming(game);
    const full = pile.offsetWidth;

    const bounds = element.parentElement!.getBoundingClientRect();
    const width = Math.min(full * LARGE, LARGE_WIDTH);
    const middle: Box = { x: (bounds.left + bounds.right - width) / 2, y: stock.top + (stock.height - width * ASPECT) / 2, width };
    const there = { opacity: 1, transform: placeIn(middle, full) };
    animate(
      pile,
      [{ ...there, opacity: 0 }, { ...there, offset: 150 / end }, { ...there, offset: settle / end, easing: EASING }, { opacity: 1, transform: placeIn(boxOf(stock), full) }],
      { duration: end },
    );
    hide(findPiles(), end);

    // Both halves go aside, and come back one card at a time from either side.
    [...pile.children].forEach((packet, i) => {
      const lift = `translateY(${-i * 1.1}px)`;
      const aside = `${lift} translateX(${i % 2 ? 62 : -62}%) rotate(${i % 2 ? 7 : -7}deg)`;
      const frames = Array.from({ length: RIFFLES }, (_, riffle): Keyframe[] => {
        const at = (part: number) => (riffle + part) / RIFFLES;
        const back = 0.45 + (i / PACKETS) * 0.3;
        return [
          { offset: at(0), transform: lift, easing: "ease-out" },
          { offset: at(0.28), transform: aside },
          { offset: at(back), transform: aside, easing: "ease-in" },
          { offset: at(back + 0.2), transform: lift },
        ];
      });
      animate(packet, [...frames.flat(), { offset: 1, transform: lift }], { duration: SHUFFLE_MS, fill: "forwards" });
    });

    Object.assign(caption.current!.style, { left: `${(bounds.left + bounds.right) / 2}px`, top: `${middle.y + width * ASPECT + 2 * GAP}px` });
    animate(
      caption.current!,
      [{ opacity: 0 }, { opacity: 1, offset: 200 / settle }, { opacity: 1, offset: 1 - 200 / settle }, { opacity: 0 }],
      { duration: settle },
    );

    const hands = game.players.map((_, player) => findHand(player)!);
    const places = [...hands[me]!.querySelectorAll("[data-card]")];
    element.querySelectorAll("[data-flyer]").forEach((card, i) => {
      const player = (starter + i) % count;
      const turn = Math.floor(i / count);
      const own = player === me;
      const leaves = SHUFFLE_MS + i * interval;
      const target = own ? boxOf(places[turn]!.getBoundingClientRect()) : centredIn(hands[player]!.getBoundingClientRect());
      const frames = [
        { opacity: 1, transform: placeIn(middle, full), easing: EASING },
        { opacity: 1, transform: placeIn(target, full) },
      ];
      animate(card, frames, { delay: leaves, duration: DEAL_MS });
      if (own) {
        const delay = leaves + DEAL_MS - TURN_MS;
        animate(card.firstElementChild!, [{ transform: "rotateY(180deg)" }, { transform: "none" }], { delay, duration: TURN_MS, fill: "backwards" });
        hide(places[turn]!.closest("li"), leaves + DEAL_MS);
      } else {
        // The small hand grows with every card, as far as it shows them.
        hide(hands[player]!.children[turn], leaves + DEAL_MS);
        if (turn === game.handSize - 1) hide(hands[player]!.nextElementSibling, leaves + DEAL_MS);
      }
    });
    // The line below a combination would give it away.
    hands[me]!.querySelectorAll(":scope > li > span").forEach((line) => hide(line, settle));
    return stop;
  }, [game, starter, count, me]);

  const shuffler = room.seats[deal.shuffler ?? starter]!;
  return (
    <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-20">
      <div ref={deck} className="absolute top-0 left-0 aspect-5/7 w-(--face) origin-top-left opacity-0">
        {Array.from({ length: PACKETS }, (_, i) => (
          <div key={i} className="absolute inset-0">
            <CardBack />
          </div>
        ))}
      </div>
      <p
        ref={caption}
        className="absolute w-max max-w-[92vw] -translate-x-1/2 rounded-full border-3 bg-card px-3.5 py-1 text-center text-sm font-extrabold text-card-foreground opacity-0 shadow-md"
        style={{ borderColor: playerLine(shuffler.color) }}
      >
        {describeEvent({ ...deal }, room.seats, t)}
      </p>
      {dealt.map(({ player, card }, i) => (
        <FlyingCard key={i} card={card} color={playerLine(room.seats[player]!.color)} />
      ))}
    </div>
  );
}
