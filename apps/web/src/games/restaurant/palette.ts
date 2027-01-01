import { marketOf, type Ingredient, type Place } from "@kj/game/restaurant";

/** The awning of each place, and a hint of it behind everything that is sold there. */
export const PLACE_COLORS: Record<Place, string> = {
  carbs: "#d58a1c",
  garden: "#2f9144",
  vegetables: "#87951b",
  meat: "#c8392f",
  prepared: "#2b7bb5",
  mystery: "#7a3fb0",
  supplier: "#5a6a82",
};

/** A panel with a little of this colour in it, by day and by night. */
export function tinted(color: string): string {
  return `color-mix(in oklab, ${color} var(--tint), var(--card))`;
}

export function ingredientTint(item: Ingredient): string {
  return tinted(PLACE_COLORS[marketOf(item)]);
}
