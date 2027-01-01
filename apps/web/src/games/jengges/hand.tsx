"use client";

import { CLOSING_FACTOR, valueOf, type Action, type Card, type GameView, type TakeOption } from "@kj/game/jengges";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { groupHand, newCards } from "./moves";
import { CardFace, MiniCards, MiniCombos } from "./playing-card";
import { handOf } from "./use-discard-flight";

/** Your own side of the mat: what you have shown, your hand, and what you can do with it. */
export function MyPlace({
  game,
  selected,
  closing,
  showing,
  taking,
  onSelect,
  onAct,
  onDiscard,
  onCancel,
}: {
  game: GameView;
  selected: readonly Card[];
  /** The cards that can close the round now. */
  closing: readonly Card[];
  /** What showing the selected cards would be, when that is possible. */
  showing: Action | null;
  /** The ways to take the chosen discards, when the player is doing that. */
  taking: { count: number; options: TakeOption[] } | null;
  /** null when it is not your turn. */
  onSelect: ((card: Card) => void) | null;
  onAct: (action: Action) => void;
  /** Gets the place of the card, for the way to the pile. */
  onDiscard: (card: Card, from: DOMRect) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const s = t.jengges.screen;
  const hand = useRef<HTMLUListElement>(null);
  const { shown } = game.players[game.you.index]!;
  const fresh = newCards(game);
  const only = selected.length === 1 ? selected[0]! : null;
  return (
    <section className="flex flex-col items-center gap-2.5">
      {shown.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <h2 className="text-xs font-bold">{s.onTable}</h2>
          <MiniCombos combos={shown} className="[--mini:1.6rem] sm:[--mini:1.9rem]" />
        </div>
      )}

      <div className="flex min-h-11 w-full flex-wrap items-center justify-center gap-2">
        {taking ? (
          <TakeChoice {...taking} pile={game.pile} onAct={onAct} onCancel={onCancel} />
        ) : (
          <>
            {showing && (
              <Button variant="secondary" className="h-11 px-4 font-bold shadow-sm" onClick={() => onAct(showing)}>
                {s.show}
              </Button>
            )}
            {game.drawn && only !== null && (
              <Button
                variant={closing.includes(only) ? "secondary" : "default"}
                className="h-11 px-5 font-bold shadow-sm"
                onClick={() => {
                  const card = hand.current!.querySelector("[aria-pressed=true]")!;
                  onDiscard(only, card.getBoundingClientRect());
                }}
              >
                {s.discard}
              </Button>
            )}
            {only !== null && closing.includes(only) && (
              <Button
                className="h-11 bg-aura px-5 font-extrabold text-[#2b1a06] shadow-sm hover:bg-aura/85"
                onClick={() => onAct({ type: "close", card: only })}
              >
                {s.close(CLOSING_FACTOR * valueOf(only))}
              </Button>
            )}
          </>
        )}
      </div>

      <ul ref={hand} {...handOf(game.you.index)} aria-label={s.yourHand} className="flex flex-wrap items-end justify-center gap-x-4 gap-y-3">
        {groupHand(game.you.hand).map(({ combination, cards }) => (
          <li key={combination ? cards.join() : "left"} className="flex flex-col items-center gap-1">
            <ul aria-label={combination ? s.combination : undefined} className="flex flex-wrap justify-center gap-x-1 gap-y-2.5">
              {cards.map((card) => {
                const chosen = selected.includes(card);
                return (
                  <li key={card} className="relative">
                    <button
                      type="button"
                      disabled={!onSelect}
                      aria-pressed={chosen}
                      aria-label={t.jengges.cardName(card)}
                      onClick={() => onSelect?.(card)}
                      className={cn(
                        "block rounded-[9%] transition-transform outline-none focus-visible:ring-4 focus-visible:ring-ring",
                        onSelect && "hover:-translate-y-1",
                        closing.includes(card) && "ring-4 ring-aura",
                        chosen && "-translate-y-2.5 ring-4 ring-primary hover:-translate-y-2.5",
                      )}
                    >
                      <CardFace card={card} className={cn(fresh.includes(card) && "animate-deal")} />
                    </button>
                    {fresh.includes(card) && !chosen && (
                      <span className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-primary px-1.5 text-[10px] leading-4 font-bold text-primary-foreground">
                        {s.newCard}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            {combination && <span aria-hidden className="h-1 w-full rounded-full bg-done" title={s.combination} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TakeChoice({
  count,
  options,
  pile,
  onAct,
  onCancel,
}: {
  count: number;
  options: TakeOption[];
  pile: readonly Card[];
  onAct: (action: Action) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const s = t.jengges.screen;
  return (
    <div className="flex max-w-xl flex-col gap-2 rounded-xl bg-card p-3 text-card-foreground shadow-md">
      <p className="text-sm font-extrabold">{s.takeTitle(count)}</p>
      <div className="flex flex-wrap items-center gap-2 [--mini:1.6rem]">
        {options.map((option) => {
          // What is taken but not shown counts against you as long as it fits nowhere.
          const rest = pile.slice(-count).filter((card) => !option.combo.cards.includes(card));
          return (
            <button
              key={`${option.onto} ${option.cards}`}
              type="button"
              className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-background px-2.5 py-1.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
              onClick={() => onAct({ type: "take", count, cards: option.cards, onto: option.onto })}
            >
              <MiniCards cards={option.combo.cards} className="flex-nowrap" />
              {option.onto !== null && <span className="text-xs text-muted-foreground">{s.addTo}</span>}
              {rest.length > 0 && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground [--mini:1.1rem]">
                  <MiniCards cards={rest} className="flex-nowrap" /> {s.toHand}
                </span>
              )}
            </button>
          );
        })}
        <Button variant="ghost" className="h-11 px-3 font-bold" onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </div>
  );
}
