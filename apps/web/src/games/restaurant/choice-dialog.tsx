"use client";

import type { SeatView } from "@kj/game";
import { getRecipe, MARKETS, type Answer, type GameView, type PendingChoice } from "@kj/game/restaurant";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CardLine } from "./action-card";
import { IngredientPicker, pickable } from "./choices";
import { RecipeCard } from "./recipe-card";
import { ordersOf } from "./table";

/** A decision during the game. It can be put aside to look at the table first. */
export function ChoiceDialog({
  choice,
  view,
  seats,
  open,
  onOpenChange,
}: {
  /** Choosing a chef has a dialog of its own. */
  choice: Exclude<PendingChoice, { type: "chef" }>;
  view: GameView;
  seats: SeatView[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const c = r.choice;
  const me = view.players[view.you.index]!;
  /** Positions in whatever there is to choose from. */
  const [picked, setPicked] = useState<number[]>([]);
  const answer = (value: Answer) => gameClient.act({ type: "choose", id: choice.id, answer: value });
  /** A new pick pushes out the oldest one, so that changing your mind takes one click. */
  const pick = (position: number, count: number) =>
    setPicked(picked.includes(position) ? picked.filter((i) => i !== position) : [...picked, position].slice(-count));

  let title = "";
  let text = "";
  let body: ReactNode = null;
  /** The button that sends a choice of several things, once there are enough of them. */
  let send: { enough: boolean; answer: () => Answer } | null = null;

  switch (choice.type) {
    case "block": {
      const other = seats[choice.saving ? choice.target : choice.by]!.name;
      title = choice.saving ? c.save(other) : c.block(other);
      text = choice.saving ? c.saveBody(other) : c.blockBody(other, r.strike(choice.strike));
      body = (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="h-12 font-bold"
            onClick={() => answer({ type: "block", play: false })}
          >
            {c.letGo}
          </Button>
          <Button className="h-12 font-bold" onClick={() => answer({ type: "block", play: true })}>
            {c.useBlock}
          </Button>
        </div>
      );
      break;
    }
    case "discard":
      title = c.discard;
      text = c.discardBody;
      body = (
        <IngredientPicker
          label={c.discard}
          items={me.pantry}
          chosen={[]}
          onToggle={(i) => answer({ type: "discard", ingredient: me.pantry[i]! })}
        />
      );
      break;
    case "raid": {
      const { raid } = view.you;
      const count = Math.min(2, raid.length);
      title = c.raid(r.places[choice.market]);
      text = c.raidBody(count);
      body = (
        <IngredientPicker label={title} items={raid} chosen={picked} onToggle={(i) => pick(i, count)} />
      );
      send = {
        enough: picked.length === count,
        answer: () => ({ type: "raid", ingredients: picked.map((i) => raid[i]!) }),
      };
      break;
    }
    case "recipe":
      title = c.recipe(r.kinds[choice.kind]);
      text = c.recipeBody;
      body = (
        <div className="grid gap-2 sm:grid-cols-2">
          {choice.options.map((id) => {
            const [order] = ordersOf({ ...me, recipes: { basic: null, gourmet: null, [choice.kind]: id } });
            return (
              <button
                key={id}
                type="button"
                onClick={() => answer({ type: "recipe", recipeId: id })}
                className={cn(pickable, "flex rounded-xl text-left hover:brightness-95")}
              >
                <RecipeCard recipe={getRecipe(id)} ready={order!.ready} home={me.cuisine} className="w-full" />
              </button>
            );
          })}
        </div>
      );
      break;
    case "relief":
      title = c.relief;
      body = (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="h-12 font-bold"
            onClick={() => answer({ type: "relief", take: "garbage" })}
          >
            {c.reliefGarbage(Math.min(2, me.garbage + me.freshGarbage))}
          </Button>
          <Button
            variant="outline"
            className="h-12 font-bold"
            onClick={() => answer({ type: "relief", take: "money" })}
          >
            {c.reliefMoney(r.money(choice.money))}
          </Button>
        </div>
      );
      break;
    case "cards":
      title = c.cards;
      text = c.cardsBody(choice.keep);
      body = (
        <div role="group" aria-label={title} className="flex flex-col gap-2">
          {choice.options.map((card, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={picked.includes(i)}
              onClick={() => pick(i, choice.keep)}
              className={cn(pickable, "border bg-card p-2")}
            >
              <CardLine card={card} full />
            </button>
          ))}
        </div>
      );
      send = {
        enough: picked.length === choice.keep,
        answer: () => ({ type: "cards", keep: picked.map((i) => choice.options[i]!) }),
      };
      break;
    case "shelves": {
      const full = MARKETS.filter((market) => view.markets[market].shelfCount > 0);
      const count = Math.min(choice.count, full.length);
      title = c.shelves;
      text = c.shelvesBody(count);
      body = (
        <div role="group" aria-label={title} className="grid grid-cols-2 gap-2">
          {full.map((market, i) => (
            <button
              key={market}
              type="button"
              aria-pressed={picked.includes(i)}
              onClick={() => pick(i, count)}
              className={cn(pickable, "min-h-12 border bg-card px-3 text-left font-bold")}
            >
              {r.places[market]}
            </button>
          ))}
        </div>
      );
      send = {
        enough: picked.length === count,
        answer: () => ({ type: "shelves", markets: picked.map((i) => full[i]!) }),
      };
      break;
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={r.screen.hide}
        className={cn(
          "flex max-h-[calc(100dvh-1rem)] flex-col",
          choice.type === "recipe" ? "sm:max-w-2xl" : "sm:max-w-md",
        )}
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-extrabold">{title}</DialogTitle>
          <DialogDescription className={text ? "text-foreground" : "sr-only"}>{text || title}</DialogDescription>
        </DialogHeader>
        <div className="-m-1 min-h-0 overflow-y-auto p-1">{body}</div>
        {send && (
          <Button className="h-11 font-bold" disabled={!send.enough} onClick={() => answer(send.answer())}>
            {c.confirm}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
