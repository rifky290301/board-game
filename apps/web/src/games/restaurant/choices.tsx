"use client";

import type { SeatView } from "@kj/game";
import type { GameView, Ingredient } from "@kj/game/restaurant";
import { MinusIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlayerFace } from "./player-face";
import { Tile } from "./tile";

/** The look of everything that can be picked from a group. */
export const pickable =
  "rounded-lg outline-none ring-offset-2 ring-offset-popover transition-shadow focus-visible:ring-3 focus-visible:ring-ring aria-pressed:ring-3 aria-pressed:ring-primary disabled:opacity-45";

/** The other chefs, to choose one or more from. */
export function TargetPicker({
  label,
  view,
  seats,
  options,
  chosen,
  onToggle,
  note,
}: {
  label: string;
  view: GameView;
  seats: SeatView[];
  options: number[];
  chosen: number[];
  onToggle: (player: number) => void;
  /** Something that helps to choose, such as where a chef is. */
  note?: (player: number) => ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((player) => {
        const seat = seats[player]!;
        return (
          <button
            key={seat.id}
            type="button"
            aria-pressed={chosen.includes(player)}
            onClick={() => onToggle(player)}
            className={cn(pickable, "flex min-h-12 items-center gap-2 border bg-card px-2.5 py-1.5 text-left")}
          >
            <PlayerFace seat={seat} chef={view.players[player]!.chef} className="size-9" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-bold">{seat.name}</span>
              {note && <span className="block text-xs text-muted-foreground">{note(player)}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Ingredients to choose from. The same one can be there more than once. */
export function IngredientPicker({
  label,
  items,
  chosen,
  onToggle,
}: {
  label: string;
  items: readonly Ingredient[];
  /** Positions in `items`. */
  chosen: number[];
  onToggle: (position: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-2">
      {items.map((item, position) => (
        <button
          key={position}
          type="button"
          aria-pressed={chosen.includes(position)}
          onClick={() => onToggle(position)}
          className={cn(pickable, "flex")}
        >
          <Tile item={item} />
        </button>
      ))}
    </div>
  );
}

/** A number between two buttons. */
export function Stepper({
  value,
  text,
  min = 0,
  max,
  step = 1,
  less,
  more,
  onChange,
}: {
  value: number;
  text: string;
  min?: number;
  max: number;
  step?: number;
  /** What the buttons do, for those who cannot see them. */
  less: string;
  more: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="size-10"
        aria-label={less}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        <MinusIcon />
      </Button>
      <output className="min-w-20 text-center font-extrabold tabular-nums">{text}</output>
      <Button
        variant="outline"
        size="icon"
        className="size-10"
        aria-label={more}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
