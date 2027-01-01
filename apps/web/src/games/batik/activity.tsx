"use client";

import type { SeatView } from "@kj/game";
import type { GameView, LogEntry } from "@kj/game/batik";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerLine } from "@/lib/palette";

export function describeEvent(event: LogEntry, seats: SeatView[], t: Dictionary): string {
  const { log, motifs } = t.batik;
  const nameOf = (player: number) => seats[player]?.name ?? "?";
  switch (event.type) {
    case "round":
      return log.round(event.round, nameOf(event.starter));
    case "take": {
      const where = event.from === "table" ? null : event.from + 1;
      return [
        log.take(nameOf(event.player), event.count, motifs[event.motif], where),
        event.canting && log.canting,
        event.scrapped > 0 && log.scrapped(event.scrapped),
      ]
        .filter(Boolean)
        .join(" ");
    }
    case "sew": {
      const gained = event.sewn.reduce((sum, { points }) => sum + points, 0);
      return log.sew(nameOf(event.player), event.sewn.length, gained, event.lost);
    }
  }
}

export function Activity({ game, seats }: { game: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  return (
    <ol className="flex flex-col gap-1.5 text-[13px] leading-snug" aria-label={t.game.activity}>
      {game.log.toReversed().map((event) => (
        <li key={event.seq} className="flex gap-2">
          <span
            className="mt-[5px] size-2 shrink-0 rounded-full bg-input"
            style={"player" in event ? { background: playerLine(seats[event.player]?.color ?? 0) } : undefined}
            aria-hidden
          />
          {describeEvent(event, seats, t)}
        </li>
      ))}
    </ol>
  );
}
