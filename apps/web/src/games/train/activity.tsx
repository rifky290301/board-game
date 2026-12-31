"use client";

import type { SeatView } from "@kj/game";
import { getMap, type GameView, type LogEntry, type MapId } from "@kj/game/train";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerLine } from "@/lib/palette";

/** Names of the two places that a route connects. */
export function routeEnds(mapId: MapId, routeId: string): [a: string, b: string] {
  const map = getMap(mapId);
  const route = map.route.get(routeId)!;
  return [map.city.get(route.a)!.name, map.city.get(route.b)!.name];
}

export function describeEvent(
  event: LogEntry,
  seats: SeatView[],
  mapId: MapId,
  t: Dictionary,
): string {
  if (event.type === "marketReset") return t.train.log.marketReset;
  const name = seats[event.player]?.name ?? "?";
  switch (event.type) {
    case "drawDeck":
      return t.train.log.drawDeck(name);
    case "drawMarket":
      return t.train.log.drawMarket(name, t.train.colors[event.card]);
    case "claimRoute":
      return t.train.log.claimRoute(name, ...routeEnds(mapId, event.routeId), event.points);
    case "tunnel":
      return t.train.log.tunnel(name, event.revealed.map((c) => t.train.colors[c]).join(", "), event.extra);
    case "tunnelFailed":
      return t.train.log.tunnelFailed(name, ...routeEnds(mapId, event.routeId));
    case "buildStation":
      return t.train.log.buildStation(name, getMap(mapId).city.get(event.cityId)!.name);
    case "keepTickets":
      return t.train.log.keepTickets(name, event.count);
    case "finalRound":
      return t.train.log.finalRound(name);
    case "pass":
      return t.train.log.pass(name);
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
                ? { background: playerLine(seats[event.player]?.color ?? 0) }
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
