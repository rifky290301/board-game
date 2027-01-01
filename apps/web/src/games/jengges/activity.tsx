"use client";

import type { SeatView } from "@kj/game";
import type { GameView, LogEntry } from "@kj/game/jengges";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerLine } from "@/lib/palette";
import { plain, signed } from "./moves";

export function describeEvent(event: LogEntry, seats: SeatView[], t: Dictionary): string {
  const { log, cardName } = t.jengges;
  const nameOf = (player: number) => seats[player]?.name ?? "?";
  const list = (cards: number[]) => cards.map(cardName).join(", ");
  switch (event.type) {
    case "round":
      return log.round(event.round, nameOf(event.starter), event.shuffler === null ? null : nameOf(event.shuffler));
    case "draw":
      return log.draw(nameOf(event.player));
    case "take":
      return `${log.take(nameOf(event.player), list(event.cards))} ${log.show(nameOf(event.player), list(event.combo.cards))}`;
    case "show":
      return log.show(nameOf(event.player), list(event.combo.cards));
    case "discard":
      return log.discard(nameOf(event.player), cardName(event.card));
    case "close":
      return log.close(nameOf(event.player), cardName(event.card));
    case "empty":
      return log.empty;
    case "points":
      return log.points(nameOf(event.player), signed(event.points), plain(event.total));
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
