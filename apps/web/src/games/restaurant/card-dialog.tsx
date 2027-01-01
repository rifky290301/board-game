"use client";

import type { SeatView } from "@kj/game";
import {
  DISH_CARDS,
  EARLY_CARDS,
  INGREDIENTS,
  marketOf,
  MARKETS,
  type ActionCard,
  type CardPlay,
  type GameView,
  type Ingredient,
  type Market,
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
import { CardSign } from "./action-card";
import { IngredientPicker, pickable, TargetPicker } from "./choices";

/** How many chefs a card can be aimed at, and nothing for the others. */
const TARGETS: Partial<Record<ActionCard, number>> = {
  steal: 1,
  robbery: 1,
  critic: 1,
  pickpocket: 1,
  inspector: 2,
  closure: 2,
  contamination: Infinity,
  roadblock: Infinity,
};
const ORDINARY = INGREDIENTS.filter((item) => marketOf(item) !== "mystery");

interface Picks {
  targets: number[];
  ingredient: Ingredient | null;
  market: Market | null;
  slot: number | null;
}

/** The action for these picks, or null while something is missing. */
function buildPlay(card: ActionCard, { targets, ingredient, market, slot }: Picks): CardPlay | null {
  const [target] = targets;
  switch (card) {
    case "steal":
      return target !== undefined && ingredient ? { card, target, ingredient } : null;
    case "robbery":
    case "critic":
    case "pickpocket":
      return target !== undefined ? { card, target } : null;
    case "contamination":
    case "roadblock":
    case "inspector":
    case "closure":
      return targets.length > 0 ? { card, targets } : null;
    case "monopoly":
      return ingredient && { card, ingredient };
    case "fridgeRaid":
    case "rats":
      return market && { card, market };
    case "specialOrder":
      return market && slot !== null ? { card, market, slot } : null;
    case "block":
    case "review":
    case "vegan":
      return null;
    default:
      return { card };
  }
}

/** Explains a card, and plays it if this is the moment for it. */
export function CardDialog({
  card,
  view,
  seats,
  onClose,
}: {
  card: ActionCard;
  view: GameView;
  seats: SeatView[];
  onClose: () => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const { index } = view.you;
  const me = view.players[index]!;
  const [picks, setPicks] = useState<Picks>({ targets: [], ingredient: null, market: null, slot: null });
  const [name, text] = r.cards[card];
  const early = EARLY_CARDS.includes(card);
  const isDishCard = (DISH_CARDS as readonly ActionCard[]).includes(card);

  const reason =
    card === "block"
      ? r.card.auto
      : isDishCard
        ? r.card.withDish
        : me.today.cardPlayed
          ? r.card.onePerDay
          : early && view.phase !== "plan"
            ? r.card.early
            : view.phase !== "plan" && view.phase !== "shop"
              ? r.card.later
              : null;
  const useless =
    (card === "jackpot" && new Set(me.pantry).size === me.pantry.length) ||
    (card === "recycling" && me.garbage === 0);

  const limit = TARGETS[card];
  const options = view.players.flatMap(({ cardCount, pantry }, i) => {
    if (i === index) return [];
    if (card === "pickpocket" && cardCount === 0) return [];
    return card === "steal" && pantry.length === 0 ? [] : [i];
  });
  const toggle = (player: number) => {
    const { targets } = picks;
    const next = targets.includes(player)
      ? targets.filter((other) => other !== player)
      : [...targets, player].slice(-limit!);
    setPicks({ ...picks, targets: next, ingredient: null });
  };
  const [first] = picks.targets;
  const pantry = card === "steal" && first !== undefined ? [...new Set(view.players[first]!.pantry)] : null;
  const play = buildPlay(card, picks);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={t.close}
        className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 pr-8 text-lg font-extrabold">
            <CardSign card={card} className="size-11" />
            {name}
          </DialogTitle>
          <DialogDescription className="text-foreground">{text}</DialogDescription>
        </DialogHeader>
        {!reason && (
          <div className="-m-1 flex min-h-0 flex-col gap-3 overflow-y-auto p-1">
            {limit && (
              <Step title={limit === 1 ? r.card.target : r.card.targets(limit)}>
                <TargetPicker
                  label={r.card.target}
                  view={view}
                  seats={seats}
                  options={options}
                  chosen={picks.targets}
                  onToggle={toggle}
                  note={(player) => {
                    const other = view.players[player]!;
                    if (card === "robbery") return r.money(other.money);
                    if (card === "inspector") return r.garbage(other.garbage);
                    if (card === "pickpocket") return `${other.cardCount} ${r.screen.actionCards}`;
                    return r.points(other.points);
                  }}
                />
              </Step>
            )}
            {(pantry ?? (card === "monopoly" ? ORDINARY : null)) && (
              <Step title={r.card.ingredient}>
                <IngredientPicker
                  label={r.card.ingredient}
                  items={pantry ?? ORDINARY}
                  chosen={(pantry ?? ORDINARY).flatMap((item, i) => (item === picks.ingredient ? [i] : []))}
                  onToggle={(i) => setPicks({ ...picks, ingredient: (pantry ?? ORDINARY)[i]! })}
                />
              </Step>
            )}
            {(card === "fridgeRaid" || card === "rats") && (
              <Step title={r.card.market}>
                <div className="grid grid-cols-2 gap-2">
                  {MARKETS.map((market) => (
                    <button
                      key={market}
                      type="button"
                      aria-pressed={picks.market === market}
                      disabled={card === "fridgeRaid" && view.markets[market].shelfCount === 0}
                      onClick={() => setPicks({ ...picks, market })}
                      className={cn(pickable, "min-h-11 border bg-card px-3 text-left font-bold")}
                    >
                      {r.places[market]}
                    </button>
                  ))}
                </div>
              </Step>
            )}
            {card === "specialOrder" && (
              <Step title={r.card.slot}>
                {MARKETS.map((market) => {
                  const slots = view.markets[market].display.flatMap((item, slot) => (item ? [{ item, slot }] : []));
                  return (
                    <div key={market}>
                      <h4 className="mb-1 text-xs font-semibold text-muted-foreground">{r.places[market]}</h4>
                      <IngredientPicker
                        label={r.places[market]}
                        items={slots.map(({ item }) => item)}
                        chosen={slots.flatMap(({ slot }, i) =>
                          picks.market === market && picks.slot === slot ? [i] : [],
                        )}
                        onToggle={(i) => setPicks({ ...picks, market, slot: slots[i]!.slot })}
                      />
                    </div>
                  );
                })}
              </Step>
            )}
          </div>
        )}
        {reason ? (
          <p className="font-semibold text-muted-foreground">{reason}</p>
        ) : (
          <Button
            className="h-11 font-bold"
            disabled={!play || useless}
            onClick={() => {
              if (play) gameClient.act({ type: "playCard", play });
              onClose();
            }}
          >
            {useless ? t.errors.nothingToGain : r.card.play}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-extrabold">{title}</h3>
      {children}
    </section>
  );
}
