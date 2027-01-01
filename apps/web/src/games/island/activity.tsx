import type { SeatView } from "@kj/game";
import { total, type GameEvent, type GameView, type Goods } from "@kj/game/island";
import { HandshakeIcon, XIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n/id";
import { playerColor } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { CardArt, Medal } from "./art/cards";
import { GoodsArt } from "./art/goods";
import { BoarsArt, PieceArt } from "./art/pieces";
import { Die } from "./dice";

export function describeEvent(event: GameEvent, seats: SeatView[], t: Dictionary): string {
  const { log, list, resources, pieces, cards, bonuses } = t.island;
  const nameOf = (player: number) => seats[player]?.name ?? "?";
  const name = nameOf(event.player);
  const everyone = (harvest: Goods[]) =>
    harvest.flatMap((goods, i) => (total(goods) > 0 ? [`${nameOf(i)} ${list(goods)}`] : [])).join("; ");
  switch (event.type) {
    case "settle":
      return log.settle(name);
    case "roll":
      return log.roll(name, event.dice[0] + event.dice[1], everyone(event.harvest));
    case "drop":
      return log.drop(name, total(event.goods));
    case "boars":
      if (event.victim === null) return log.boars(name);
      if (event.guarded) return log.guarded(name, nameOf(event.victim));
      return log.raid(name, nameOf(event.victim), event.resource && resources[event.resource]);
    case "build":
      return log.build(name, pieces[event.piece]);
    case "market":
      return log.market(name, `${event.count} ${resources[event.give]}`, `1 ${resources[event.take]}`);
    case "deal":
      return log.deal(name, nameOf(event.partner), list(event.give), list(event.take));
    case "noDeal":
      return log.noDeal(name);
    case "buyCard":
      return log.buyCard(name, cards[event.card].name);
    case "playCard":
      return log.playCard(name, cards[event.card].name, event.harvest && everyone(event.harvest));
    case "bonus":
      return log.bonus(name, bonuses[event.bonus].name, event.from === null ? null : nameOf(event.from));
  }
}

/** A small picture of what happened. */
function EventArt({ event, color }: { event: GameEvent; color: string }) {
  switch (event.type) {
    case "settle":
      return <PieceArt piece="village" color={color} className="size-7" />;
    case "build":
      return <PieceArt piece={event.piece} color={color} className="size-7" />;
    case "roll":
      return (
        <span className="flex gap-px">
          {event.dice.map((value, i) => (
            <Die key={i} value={value} className="size-3.75" />
          ))}
        </span>
      );
    case "drop":
    case "boars":
      return (
        <svg viewBox="-54 -36 108 74" className="w-7.5">
          <BoarsArt />
        </svg>
      );
    case "market":
      return <GoodsArt resource={event.take} className="size-6" />;
    case "deal":
      return <HandshakeIcon className="size-4.5" />;
    case "noDeal":
      return <XIcon className="size-4 opacity-60" />;
    case "buyCard":
    case "playCard":
      return <CardArt card={event.card} className="size-full rounded-md" />;
    case "bonus":
      return <Medal bonus={event.bonus} className="size-6.5" />;
  }
}

export function Activity({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  return (
    <ol className="flex flex-col gap-1.5 text-[13px] leading-snug" aria-label={t.game.activity}>
      {view.log.toReversed().map((event, i) => {
        const color = playerColor(seats[event.player]?.color ?? 0);
        return (
          <li key={event.seq} className={cn("flex items-center gap-2 rounded-lg p-1 pr-2", i === 0 && "bg-card font-semibold shadow-sm")}>
            <span
              className="grid size-8.5 shrink-0 place-items-center rounded-md"
              style={{ background: `color-mix(in oklab, ${color} calc(var(--tint) * 1.6), var(--card))` }}
              aria-hidden
            >
              <EventArt event={event} color={color} />
            </span>
            <span className="min-w-0">{describeEvent(event, seats, t)}</span>
          </li>
        );
      })}
    </ol>
  );
}
