"use client";

import type { SeatView } from "@kj/game";
import { CHEFS, type GameView } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { ChefPortrait } from "./art/chefs";

/** Introduces everybody's chef on the first day. Each one opens that restaurant. */
export function ChefsRow({
  view,
  seats,
  onLook,
}: {
  view: GameView;
  seats: SeatView[];
  onLook: (player: number) => void;
}) {
  const { screen, intro } = useI18n().t.restaurant;
  return (
    <section className="rounded-xl bg-card px-2 py-2" aria-label={intro.everyone}>
      <ul className="flex flex-wrap gap-1.5">
        {view.players.map(
          ({ chef }, i) =>
            chef && (
              <li key={i} className="flex min-w-0">
                <button
                  type="button"
                  title={screen.look(seats[i]!.name)}
                  onClick={() => onLook(i)}
                  className="flex min-w-0 items-center gap-2 rounded-lg py-0.5 pr-2 pl-0.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <ChefPortrait
                    chef={chef}
                    className="size-10 shrink-0 rounded-lg border-2"
                    style={{ borderColor: playerLine(seats[i]!.color) }}
                  />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[13px] font-extrabold">{CHEFS[chef]}</span>
                    <span className="block truncate text-xs text-muted-foreground">{seats[i]!.name}</span>
                  </span>
                </button>
              </li>
            ),
        )}
      </ul>
    </section>
  );
}
