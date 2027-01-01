"use client";

import {
  CARD_PRICES,
  covers,
  isPlaced,
  MOST_CARDS,
  rainTiles,
  type Card,
  type GameView,
} from "@kj/game/island";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { CARD_COLORS, CardArt, HallArt } from "./art/cards";
import { GoodsList } from "./goods-row";

/** Opens the village hall. The cards that you can still play lie next to it. */
export function HallButton({ view, active, onOpen }: { view: GameView; active: boolean; onOpen: () => void }) {
  const { t } = useI18n();
  const r = t.island;
  return (
    <div className="absolute bottom-2.5 left-2.5 flex items-end gap-2 xl:flex-col-reverse xl:items-start">
      <button
        type="button"
        onClick={onOpen}
        className="flex flex-col items-center gap-1 rounded-lg border-2 border-[#5e3a20] bg-[#8a4f2b] p-1.5 text-xs font-extrabold text-[#fff6e0] shadow-md outline-none hover:bg-[#9a5b34] focus-visible:ring-3 focus-visible:ring-ring xl:text-sm"
      >
        <span className="flex items-center gap-1.5 px-0.5">
          <HallArt className="h-5 xl:h-6" />
          {r.hall.title}
        </span>
        <span className="hidden gap-1 xl:flex" aria-hidden>
          {view.openCards.map((card, i) => (
            <CardArt key={`${card}-${i}`} card={card} className="h-14 w-11.5 animate-deal rounded border-2 border-[#fff6e0]" />
          ))}
        </span>
      </button>
      <div className="flex gap-2">
        {view.cards[view.you.index]!.map((card, i) => (
          <button
            key={`${card}-${i}`}
            type="button"
            onClick={onOpen}
            aria-label={r.hall.held(r.cards[card].name)}
            title={r.cards[card].name}
            className="h-15 w-11.5 animate-deal overflow-hidden rounded-md border-2 border-[#fff6e0] shadow-md outline-none focus-visible:ring-3 focus-visible:ring-ring data-active:border-(--aura) data-active:ring-2 data-active:ring-(--aura) xl:h-20 xl:w-15"
            data-active={(active && !view.cardPlayed) || undefined}
          >
            <CardArt card={card} className="size-full" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Here you buy cards, and play the ones that you have. */
export function HallDialog({
  view,
  active,
  onRain,
  onClose,
}: {
  view: GameView;
  /** Whether the player can do something now. */
  active: boolean;
  /** The rain still needs a tile. */
  onRain: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.island.hall;
  const { you, openCards, cardPlayed } = view;
  const own = view.cards[you.index]!;
  const placed = view.placed[you.index]!;

  const whyNotBuy = (card: Card): string | null => {
    if (placed.includes(card)) return r.owned;
    if (!isPlaced(card) && own.length >= MOST_CARDS) return r.full;
    return null;
  };
  const whyNotPlay = (card: Card): string | null => {
    if (!active) return null;
    if (cardPlayed) return r.played;
    if (card === "boarTamer" && view.land.terrain[view.boars] === "volcano") return r.boarsHome;
    return card === "rains" && rainTiles(view, you.index).length === 0 ? r.noRain : null;
  };
  const play = (card: Card) => {
    if (card === "rains") onRain();
    else gameClient.act({ type: "playCard", card, tile: null });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-extrabold">
            <HallArt className="h-7" />
            {r.title}
          </DialogTitle>
          <DialogDescription>{active ? r.hint : r.wait}</DialogDescription>
        </DialogHeader>

        <section className="flex flex-col gap-2">
          <h3 className="font-extrabold">{r.forSale}</h3>
          <ul className="grid gap-2.5 sm:grid-cols-3">
            {openCards.map((card, i) => {
              const problem = whyNotBuy(card);
              return (
                <CardItem key={`${card}-${i}`} card={card} note={problem}>
                  <Button
                    className="h-10 w-full gap-2 font-bold"
                    disabled={!active || problem !== null || !covers(you.hand, CARD_PRICES[card])}
                    onClick={() => gameClient.act({ type: "buyCard", card })}
                  >
                    {r.buy}
                    <span className="rounded-full bg-[#fff6e0] px-2 text-[#4b2f1a]">
                      <GoodsList goods={CARD_PRICES[card]} className="gap-x-1" />
                    </span>
                  </Button>
                </CardItem>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-2 border-t pt-4">
          <h3 className="font-extrabold">{r.yours}</h3>
          {own.length + placed.length === 0 && <p className="text-sm text-muted-foreground">{r.none}</p>}
          <ul className="grid gap-2.5 sm:grid-cols-3">
            {own.map((card, i) => {
              const problem = whyNotPlay(card);
              return (
                <CardItem key={`${card}-${i}`} card={card} note={problem}>
                  <Button className="h-10 w-full font-bold" disabled={!active || problem !== null} onClick={() => play(card)}>
                    {r.play}
                  </Button>
                </CardItem>
              );
            })}
            {placed.map((card) => (
              <CardItem key={card} card={card} note={r.working} />
            ))}
          </ul>
        </section>
      </DialogContent>
    </Dialog>
  );
}

/** A whole card. On phones it lies on its side, to save room. */
function CardItem({ card, note, children }: { card: Card; note: string | null; children?: ReactNode }) {
  const { t } = useI18n();
  const { name, text } = t.island.cards[card];
  return (
    <li className="flex overflow-hidden rounded-xl border-3 border-[#fff6e0] bg-[#fff6e0] text-[#3a2410] shadow-[0_2px_8px_rgb(30_15_5/0.35)] sm:flex-col">
      <CardArt card={card} className="w-24 shrink-0 sm:hidden" />
      <CardArt card={card} wide className="hidden h-32 w-full shrink-0 sm:block" />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <p className="px-2.5 py-1 font-extrabold sm:text-center" style={{ background: CARD_COLORS[card] }}>
          {name}
        </p>
        <p className="flex-1 px-2.5 py-1.5 text-sm leading-snug">{text}</p>
        <div className="flex flex-col gap-1 px-2 pb-2">
          {note && <p className="px-0.5 text-[13px] font-bold text-[#8c3f16]">{note}</p>}
          {children}
        </div>
      </div>
    </li>
  );
}
