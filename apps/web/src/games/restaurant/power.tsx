"use client";

import type { SeatView } from "@kj/game";
import {
  cardPrice,
  CHEFS,
  isSpare,
  MARKETS,
  powerTargets,
  ingredientPrice,
  type GameView,
  type Ingredient,
  type PowerUse,
} from "@kj/game/restaurant";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientPicker, pickable, TargetPicker } from "./choices";

/** Sending someone away and changing places: the day waits for this, so it is part of the page. */
export function PowerPrompt({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { chef } = view.players[view.you.index]!;
  if (chef !== "evict" && chef !== "swap") return null;
  return (
    <section className="flex flex-col gap-3 rounded-xl border-2 border-primary bg-card p-3">
      <div>
        <h2 className="font-extrabold">{r.powersPanel.title(CHEFS[chef])}</h2>
        <p>{r.powersPanel[chef]}</p>
      </div>
      <TargetPicker
        label={r.powersPanel[chef]}
        view={view}
        seats={seats}
        options={powerTargets(view, view.you.index)}
        chosen={[]}
        onToggle={(target) => gameClient.act({ type: "usePower", use: { power: chef, target } })}
        note={(player) => {
          const { place } = view.players[player]!.today;
          return place && r.places[place];
        }}
      />
    </section>
  );
}

/** The powers that you can use whenever it suits you. */
export function PowerDialog({
  view,
  seats,
  onClose,
}: {
  view: GameView;
  seats: SeatView[];
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index } = view.you;
  const { chef, money } = view.players[index]!;
  const targets = powerTargets(view, index);
  const [target, setTarget] = useState<number | null>(targets.length === 1 ? targets[0]! : null);
  const use = (power: PowerUse) => {
    gameClient.act({ type: "usePower", use: power });
    onClose();
  };

  let question = "";
  let body = null;
  switch (chef) {
    case "giveGarbage":
      question = r.powersPanel.giveGarbage;
      body = (
        <TargetPicker
          label={question}
          view={view}
          seats={seats}
          options={targets}
          chosen={[]}
          onToggle={(player) => use({ power: "giveGarbage", target: player })}
        />
      );
      break;
    case "requisition": {
      question = r.powersPanel.requisition;
      const owner = target === null ? null : view.players[target];
      const spare: Ingredient[] = owner ? [...new Set(owner.pantry.filter((item) => isSpare(owner, item)))] : [];
      body = (
        <>
          <TargetPicker
            label={question}
            view={view}
            seats={seats}
            options={targets}
            chosen={target === null ? [] : [target]}
            onToggle={setTarget}
          />
          {target !== null && (
            <IngredientPicker
              label={r.card.ingredient}
              items={spare}
              chosen={[]}
              onToggle={(position) => use({ power: "requisition", target, ingredient: spare[position]! })}
            />
          )}
        </>
      );
      break;
    }
    case "shelfAnywhere":
      question = r.powersPanel.shelfAnywhere;
      body = (
        <div className="grid grid-cols-2 gap-2">
          {MARKETS.filter((market) => market !== "mystery").map((market) => {
            const price = ingredientPrice(view, index, market, true);
            return (
              <button
                key={market}
                type="button"
                disabled={view.markets[market].shelfCount === 0 || money < price}
                onClick={() => use({ power: "shelfAnywhere", market })}
                className={cn(pickable, "flex min-h-12 flex-col border bg-card px-3 py-1.5 text-left leading-tight")}
              >
                <span className="font-bold">{r.places[market]}</span>
                <span className="text-xs text-muted-foreground">{r.money(price)}</span>
              </button>
            );
          })}
        </div>
      );
      break;
    case "blackMarket":
      question = r.powersPanel.blackMarket(r.money(cardPrice(view, index)));
      body = (
        <Button className="h-11 font-bold" onClick={() => use({ power: "blackMarket" })}>
          {r.powerActions.blackMarket}
        </Button>
      );
      break;
  }
  if (!body || !chef) return null;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close} className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-extrabold">{r.powersPanel.title(CHEFS[chef])}</DialogTitle>
          <DialogDescription className="text-foreground">{question}</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
