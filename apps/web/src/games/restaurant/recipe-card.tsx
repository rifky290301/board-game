"use client";

import type { Cuisine, Recipe } from "@kj/game/restaurant";
import { CheckIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { DishArt } from "./art/dishes";
import { IngredientArt } from "./art/ingredients";
import { ingredientTint, KIND_COLORS, tinted } from "./palette";
import { Tag } from "./tag";
import { KindMark } from "./tile";

/** The dish in front of the colour of its kind. */
export function DishPicture({
  recipe,
  faded = false,
  className,
  children,
}: {
  recipe: Recipe;
  faded?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center rounded-lg", className)}
      style={{ background: tinted(KIND_COLORS[recipe.kind], 1.9) }}
    >
      <DishArt
        dish={recipe.id}
        className={cn("size-full transition-[opacity,filter] motion-reduce:transition-none", faded && "opacity-50 grayscale-50")}
      />
      {children}
    </span>
  );
}

/** A recipe with everything that it needs. Without `ready` it is somebody else's. */
export function RecipeCard({
  recipe,
  ready,
  home,
  className,
}: {
  recipe: Recipe;
  ready?: boolean[];
  /** The region of the restaurant that would cook it. */
  home: Cuisine;
  className?: string;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const color = KIND_COLORS[recipe.kind];
  return (
    <article className={cn("flex flex-col gap-2 rounded-xl p-2", className)} style={{ background: tinted(color) }}>
      <header className="flex gap-2.5">
        <DishPicture recipe={recipe} className="h-18 w-24 self-center p-1">
          <KindMark kind={recipe.kind} className="absolute top-1 left-1" />
        </DishPicture>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 leading-tight">
          <h3 className="text-[15px] leading-[1.15] font-extrabold">{recipe.name}</h3>
          <p className="text-xs text-muted-foreground">
            {r.kinds[recipe.kind]}, {r.cuisines[recipe.cuisine]}
          </p>
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <Tag color={color}>{r.points(recipe.points)}</Tag>
            {recipe.cuisine === home && (
              <span className="rounded-md bg-done px-1.5 py-0.5 text-xs leading-tight font-extrabold text-white" title={r.own}>
                +1
              </span>
            )}
            <span
              className="flex items-center gap-0.5 text-xs font-semibold text-muted-foreground"
              title={r.cook.leaves(recipe.garbage)}
            >
              <Trash2Icon className="size-3.5" aria-hidden />
              {recipe.garbage}
              <span className="sr-only"> {r.screen.garbage}</span>
            </span>
          </p>
        </div>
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
    </article>
  );
}

/** The ingredients without their names, where there is little room. */
export function Needs({ recipe, ready }: { recipe: Recipe; ready: boolean[] }) {
  const { screen, ingredients } = useI18n().t.restaurant;
  return (
    <span className="grid grid-cols-6 gap-0.5">
      {recipe.ingredients.map((item, i) => (
        <span
          key={item}
          className={cn("rounded border border-transparent p-px", !ready[i] && "border-dashed border-input")}
          style={ready[i] ? { background: ingredientTint(item) } : undefined}
        >
          <IngredientArt item={item} className={cn("w-full", !ready[i] && "opacity-45 grayscale-60")} />
          <span className="sr-only">{ready[i] ? screen.have(ingredients[item]) : screen.lack(ingredients[item])}</span>
        </span>
      ))}
    </span>
  );
}

/** Only the pictures, for the bottom of a phone. */
export function RecipeStrip({ recipe, ready }: { recipe: Recipe; ready: boolean[] }) {
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-1.5 text-left">
        <DishPicture recipe={recipe} className="h-7.5 w-10">
          <KindMark kind={recipe.kind} className="absolute -top-1 -left-1 size-4" />
        </DishPicture>
        <span className="line-clamp-2 min-w-0 flex-1 text-[13px] leading-[1.1] font-bold">{recipe.name}</span>
        <span className="text-base leading-none font-extrabold tabular-nums">{recipe.points}</span>
      </span>
      <Needs recipe={recipe} ready={ready} />
    </span>
  );
}
