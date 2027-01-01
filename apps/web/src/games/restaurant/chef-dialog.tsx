"use client";

import { CHEFS, RESTAURANTS, type Chef, type GameView, type PendingChoice } from "@kj/game/restaurant";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ChefFigure } from "./art/chef-figures";
import { RestaurantCard } from "./my-place";
import { RecipeCard } from "./recipe-card";
import { CUT_OUT, RegionDialog, Sheet } from "./region-dialog";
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
    <RegionDialog
      cuisine={me.cuisine}
      open={open}
      onOpenChange={onOpenChange}
      closeLabel={r.screen.hide}
      house="left-1/2 -translate-x-1/2"
      className="sm:items-center sm:text-center"
      title={r.intro.title}
      description={r.intro.body(RESTAURANTS[me.cuisine].name)}
      figures={
        // For the mouse and for fingers. The cards below do the same for everyone.
        <div className="grid size-full grid-cols-2 grid-rows-[100%]" aria-hidden>
          {choice.options.map((chef) => (
            <button
              key={chef}
              type="button"
              tabIndex={-1}
              onClick={() => setChosen(chef)}
              className={cn(
                "h-full min-w-0 origin-bottom transition-[scale,filter] duration-200 motion-reduce:transition-none",
                chosen === chef && "scale-106",
                chosen && chosen !== chef && "scale-94 brightness-90 grayscale-75",
              )}
            >
              <ChefFigure chef={chef} className="size-full" style={CUT_OUT} />
            </button>
          ))}
        </div>
      }
      footer={
        <Button
          className="h-12 text-base font-bold"
          disabled={!chosen}
          onClick={() => chosen && confirm(chosen)}
        >
          {chosen ? r.intro.choose(CHEFS[chosen]) : r.intro.pick}
        </Button>
      }
    >
      <div role="group" aria-label={r.phases.chefs} className="grid grid-cols-2 gap-3">
        {choice.options.map((chef) => (
          <ChefOption key={chef} chef={chef} chosen={chosen === chef} onChoose={() => setChosen(chef)} />
        ))}
      </div>
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <Sheet title={r.screen.myPlace}>
          <RestaurantCard player={me} house={false} />
        </Sheet>
        <Sheet title={r.screen.recipes}>
          <div className="flex flex-col gap-2">
            {ordersOf(me).map(({ recipe, ready }) => (
              <RecipeCard key={recipe.id} recipe={recipe} ready={ready} home={me.cuisine} />
            ))}
          </div>
        </Sheet>
      </div>
    </RegionDialog>
  );
}

/** What the chef who stands above it can do. */
function ChefOption({ chef, chosen, onChoose }: { chef: Chef; chosen: boolean; onChoose: () => void }) {
  const { powers } = useI18n().t.restaurant;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onChoose}
      className={cn(
        "relative flex flex-col gap-1 rounded-xl border-2 border-transparent bg-card p-2.5 text-left leading-snug outline-none transition-[border-color,box-shadow,translate] duration-150 hover:border-input focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px motion-reduce:transition-none sm:p-3",
        chosen && "border-primary shadow-[0_0_0_2px_var(--primary)] hover:border-primary",
      )}
    >
      <span className={cn("text-base leading-tight font-extrabold sm:text-lg", chosen && "pr-7")}>{CHEFS[chef]}</span>
      <span className="text-[13px] text-pretty">{powers[chef]}</span>
      {chosen && (
        <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <CheckIcon className="size-3.5" strokeWidth={3.5} aria-hidden />
        </span>
      )}
    </button>
  );
}
