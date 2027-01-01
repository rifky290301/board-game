import type { SeatView } from "@kj/game";
import { total, type GameEvent, type GameView } from "@kj/game/island";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerLine } from "@/lib/palette";

export function describeEvent(event: GameEvent, seats: SeatView[], t: Dictionary): string {
  const { log, list, resources, pieces } = t.island;
  const nameOf = (player: number) => seats[player]?.name ?? "?";
  const name = nameOf(event.player);
  switch (event.type) {
    case "settle":
      return log.settle(name);
    case "roll": {
      const harvest = event.harvest.flatMap((goods, i) => (total(goods) > 0 ? [`${nameOf(i)} ${list(goods)}`] : []));
      return log.roll(name, event.dice[0] + event.dice[1], harvest.join("; "));
    }
    case "drop":
      return log.drop(name, total(event.goods));
    case "boars":
      if (event.victim === null) return log.boars(name);
      return log.raid(name, nameOf(event.victim), event.resource && resources[event.resource]);
    case "build":
      return log.build(name, pieces[event.piece]);
    case "market":
      return log.market(name, `${event.count} ${resources[event.give]}`, `1 ${resources[event.take]}`);
    case "deal":
      return log.deal(name, nameOf(event.partner), list(event.give), list(event.take));
    case "noDeal":
      return log.noDeal(name);
  }
}

export function Activity({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  return (
    <ol className="flex flex-col gap-1.5 text-[13px] leading-snug" aria-label={t.game.activity}>
      {view.log.toReversed().map((event) => (
        <li key={event.seq} className="flex gap-2">
          <span
            className="mt-[5px] size-2 shrink-0 rounded-full"
            style={{ background: playerLine(seats[event.player]?.color ?? 0) }}
            aria-hidden
          />
          {describeEvent(event, seats, t)}
        </li>
      ))}
    </ol>
  );
}
