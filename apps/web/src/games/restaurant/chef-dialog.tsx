"use client";

import { CHEFS, RESTAURANTS, type Chef, type GameView, type PendingChoice } from "@kj/game/restaurant";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ChefPortrait } from "./art/chefs";
import { RestaurantCard } from "./my-place";
import { RecipeCard } from "./recipe-card";
import { ordersOf } from "./table";

/** The start of a game: your restaurant, your first recipes, and two chefs to choose from. */
export function ChefDialog({
  choice,
  view,
  open,
  onOpenChange,
}: {
  choice: Extract<PendingChoice, { type: "chef" }>;
  view: GameView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const me = view.players[view.you.index]!;
  const [chosen, setChosen] = useState<Chef | null>(null);
  const confirm = (chef: Chef) =>
    gameClient.act({ type: "choose", id: choice.id, answer: { type: "chef", chef } });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={r.screen.hide}
        className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-xl font-extrabold">{r.intro.title}</DialogTitle>
          <DialogDescription className="text-foreground">
            {r.intro.body(RESTAURANTS[me.cuisine].name)}
          </DialogDescription>
        </DialogHeader>
        <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1">
          <div role="group" aria-label={r.phases.chefs} className="grid gap-2.5 sm:grid-cols-2">
            {choice.options.map((chef) => (
              <ChefOption key={chef} chef={chef} chosen={chosen === chef} onChoose={() => setChosen(chef)} />
            ))}
          </div>
          <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
            <section>
              <h3 className="mb-2 text-sm font-extrabold">{r.screen.myPlace}</h3>
              <RestaurantCard player={me} />
            </section>
            <section>
              <h3 className="mb-2 text-sm font-extrabold">{r.screen.recipes}</h3>
              <div className="flex flex-col gap-2">
                {ordersOf(me).map(({ recipe, ready }) => (
                  <RecipeCard key={recipe.id} recipe={recipe} ready={ready} home={me.cuisine} />
                ))}
              </div>
            </section>
          </div>
        </div>
        <Button
          className="h-12 shrink-0 text-base font-bold"
          disabled={!chosen}
          onClick={() => chosen && confirm(chosen)}
        >
          {chosen ? r.intro.choose(CHEFS[chosen]) : r.intro.pick}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

/** On a phone the portrait is beside the text, so that both chefs fit on the screen. */
function ChefOption({ chef, chosen, onChoose }: { chef: Chef; chosen: boolean; onChoose: () => void }) {
  const { powers } = useI18n().t.restaurant;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={cn(
        "relative flex items-center gap-3 rounded-2xl border-2 bg-card p-2.5 text-left outline-none transition-[border-color,box-shadow,translate] duration-150 hover:border-input focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px motion-reduce:transition-none sm:items-stretch sm:gap-4 sm:p-3",
        chosen && "border-primary shadow-[0_0_0_2px_var(--primary)] hover:border-primary",
      )}
    >
      <ChefPortrait chef={chef} className="size-20 shrink-0 rounded-xl sm:size-32" />
      <span className="flex min-w-0 flex-1 flex-col gap-1 leading-snug sm:justify-center">
        <span className="pr-6 text-base font-extrabold sm:text-lg">{CHEFS[chef]}</span>
        <span className="text-[13px] text-pretty">{powers[chef]}</span>
      </span>
      {chosen && (
        <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <CheckIcon className="size-3.5" strokeWidth={3.5} aria-hidden />
        </span>
      )}
    </button>
  );
}
