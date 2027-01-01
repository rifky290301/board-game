"use client";

import type { Ingredient, RecipeKind } from "@kj/game/restaurant";
import { SoupIcon, StarIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IngredientArt } from "./art/ingredients";
import { ingredientTint } from "./palette";

const KIND_LOOK = {
  basic: { Icon: SoupIcon, color: "#0e7c86" },
  gourmet: { Icon: StarIcon, color: "#a86a00" },
} as const;

/** The same small sign on a recipe and on everything that it needs. */
export function KindMark({ kind, className }: { kind: RecipeKind; className?: string }) {
  const { Icon, color } = KIND_LOOK[kind];
  return (
    <span
      className={cn("grid size-5 shrink-0 place-items-center rounded-full text-white", className)}
      style={{ background: color }}
      aria-hidden
    >
      <Icon className="size-[62%]" strokeWidth={2.75} />
    </span>
  );
}

/** An ingredient with its name. What surrounds it decides what happens on a click. */
export function Tile({
  item,
  marks = [],
  count = 1,
  caption = true,
  faded = false,
  className,
  children,
}: {
  item: Ingredient;
  /** The recipes that this is for. */
  marks?: RecipeKind[];
  count?: number;
  caption?: boolean;
  faded?: boolean;
  className?: string;
  /** Below the name, for a price for example. */
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const name = t.restaurant.ingredients[item];
  return (
    <span
      className={cn(
        "relative flex w-full min-w-0 flex-col items-center rounded-lg px-0.5 pt-1 pb-1.5 text-center text-[11px]",
        className,
      )}
      style={{ background: ingredientTint(item) }}
      title={caption ? t.restaurant.effects[item] : name}
    >
      <IngredientArt item={item} className={cn("size-auto w-[calc(100%-0.25rem)] max-w-(--art,4rem)", faded && "opacity-35 grayscale")} />
      {caption ? (
        <span className="w-full leading-[1.1] font-semibold break-words hyphens-auto">{name}</span>
      ) : (
        <span className="sr-only">{name}</span>
      )}
      {children}
      {marks.length > 0 && (
        <span className="absolute -top-1 -left-1 flex flex-col gap-0.5">
          {marks.map((kind) => (
            <KindMark key={kind} kind={kind} className="size-4.5 ring-[1.5px] ring-card" />
          ))}
        </span>
      )}
      {count > 1 && (
        <span className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-extrabold text-primary-foreground tabular-nums ring-[1.5px] ring-card">
          {count}
        </span>
      )}
    </span>
  );
}
