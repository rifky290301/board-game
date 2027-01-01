"use client";

import type { Cuisine, Recipe } from "@kj/game/restaurant";
import { CheckIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientArt } from "./art/ingredients";
import { ingredientTint } from "./palette";
import { KindMark } from "./tile";

/** A recipe with everything that it needs. Without `ready` it is somebody else's. */
export function RecipeCard({
  recipe,
  ready,
  home,
  className,
  children,
}: {
  recipe: Recipe;
  ready?: boolean[];
  /** The region of the restaurant that would cook it. */
  home: Cuisine;
  className?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  return (
    <article className={cn("flex flex-col gap-2 rounded-xl border bg-card p-2.5", className)}>
      <header className="flex items-start gap-2">
        <KindMark kind={recipe.kind} className="mt-0.5 size-6" />
        <div className="min-w-0 flex-1 leading-tight">
          <h3 className="text-[15px] font-extrabold">{recipe.name}</h3>
          <p className="text-xs text-muted-foreground">
            {r.kinds[recipe.kind]}, {r.cuisines[recipe.cuisine]}
            {recipe.cuisine === home && (
              <b className="text-done dark:text-[#7fd39a]" title={r.own}>
                {" "}
                +1
              </b>
            )}
          </p>
        </div>
        <p className="shrink-0 text-right leading-none">
          <span className="text-2xl font-extrabold tabular-nums">{recipe.points}</span>
          <span className="sr-only"> {r.screen.points}</span>
          <span
            className="mt-0.5 flex items-center justify-end gap-0.5 text-xs text-muted-foreground"
            title={r.cook.leaves(recipe.garbage)}
          >
            <Trash2Icon className="size-3" aria-hidden />
            {recipe.garbage}
            <span className="sr-only"> {r.screen.garbage}</span>
          </span>
        </p>
      </header>
      <ul className="grid grid-cols-6 gap-1">
        {recipe.ingredients.map((item, i) => {
          const name = r.ingredients[item];
          const have = ready?.[i];
          return (
            <li key={item} className="min-w-0 text-center">
              <span
                className={cn(
                  "relative block rounded-md border-2 border-transparent p-0.5",
                  have === false && "border-dashed border-input",
                )}
                style={have === false ? undefined : { background: ingredientTint(item) }}
              >
                <IngredientArt
                  item={item}
                  className={cn("mx-auto w-full max-w-14", have === false && "opacity-60 grayscale-50")}
                />
                {have && (
                  <span className="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-done text-white ring-[1.5px] ring-card">
                    <CheckIcon className="size-3" strokeWidth={3.5} aria-hidden />
                  </span>
                )}
              </span>
              <span className="-mx-0.5 mt-0.5 block text-[10px] leading-[1.1] font-semibold break-words" aria-hidden>
                {name}
              </span>
              <span className="sr-only">
                {have === undefined ? name : have ? r.screen.have(name) : r.screen.lack(name)}
              </span>
            </li>
          );
        })}
      </ul>
      {children}
    </article>
  );
}

/** Only the pictures, for the bottom of a phone. */
export function RecipeStrip({ recipe, ready }: { recipe: Recipe; ready: boolean[] }) {
  const { t } = useI18n();
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-1.5 text-left">
        <KindMark kind={recipe.kind} className="size-4.5" />
        <span className="min-w-0 flex-1 truncate text-[13px] leading-none font-bold">{recipe.name}</span>
        <span className="text-sm leading-none font-extrabold tabular-nums">{recipe.points}</span>
      </span>
      <span className="grid grid-cols-6 gap-0.5">
        {recipe.ingredients.map((item, i) => (
          <span
            key={item}
            className={cn("rounded border border-transparent p-px", !ready[i] && "border-dashed border-input")}
            style={ready[i] ? { background: ingredientTint(item) } : undefined}
          >
            <IngredientArt item={item} className={cn("w-full", !ready[i] && "opacity-45 grayscale-60")} />
            <span className="sr-only">
              {ready[i]
                ? t.restaurant.screen.have(t.restaurant.ingredients[item])
                : t.restaurant.screen.lack(t.restaurant.ingredients[item])}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
