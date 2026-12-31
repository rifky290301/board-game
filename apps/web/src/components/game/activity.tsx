"use client";

import { getMap, type GameView, type LogEntry, type SeatView } from "@kj/game";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerColor } from "@/lib/palette";

export function describeEvent(
  event: LogEntry,
  seats: SeatView[],
  mapId: string,
  t: Dictionary,
): string {
  if (event.type === "marketReset") return t.log.marketReset;
  const name = seats[event.player]?.name ?? "?";
  switch (event.type) {
    case "drawDeck":
      return t.log.drawDeck(name);
    case "drawMarket":
      return t.log.drawMarket(name, t.colors[event.card]);
    case "claimRoute": {
      const map = getMap(mapId);
      const route = map.route.get(event.routeId)!;
      return t.log.claimRoute(
        name,
        map.city.get(route.a)!.name,
        map.city.get(route.b)!.name,
        event.points,
      );
    }
    case "keepTickets":
      return t.log.keepTickets(name, event.count);
    case "finalRound":
      return t.log.finalRound(name);
    case "pass":
      return t.log.pass(name);
  }
}

export function Activity({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  return (
    <ol className="flex flex-col gap-1.5 text-[13px] leading-snug" aria-label={t.game.activity}>
      {view.log.toReversed().map((event) => (
        <li key={event.seq} className="flex gap-2">
          <span
            className="mt-[5px] size-2 shrink-0 rounded-full bg-input"
            style={
              "player" in event
                ? { background: playerColor(seats[event.player]?.color ?? 0) }
                : undefined
            }
            aria-hidden
          />
          {describeEvent(event, seats, view.mapId, t)}
        </li>
      ))}
    </ol>
  );
}
