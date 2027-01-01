"use client";

import type { SeatView } from "@kj/game";
import type { GameView } from "@kj/game/restaurant";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { describeEvent } from "./describe-event";

export function Activity({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  return (
    <ol className="flex flex-col gap-1.5 text-[13px] leading-snug" aria-label={t.game.activity}>
      {view.log.toReversed().map((event) => (
        <li
          key={event.seq}
          className={cn("flex gap-2", event.type === "day" && "mb-1 border-b pb-1.5 font-bold")}
        >
          {"player" in event && (
            <span
              className="mt-[5px] size-2 shrink-0 rounded-full"
              style={{ background: playerLine(seats[event.player]?.color ?? 0) }}
              aria-hidden
            />
          )}
          {describeEvent(event, seats, t)}
        </li>
      ))}
    </ol>
  );
}
