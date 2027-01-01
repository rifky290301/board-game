import type { RoomView } from "@kj/game";
import { pointsOf, WINNING_POINTS, type GameView } from "@kj/game/island";
import { PackageIcon } from "lucide-react";
import { PlayerBadge } from "@/components/player-badge";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";

/** Whether the game is waiting for this player. */
export function isAwaited(view: GameView, player: number): boolean {
  const { phase, toDrop, deal, current } = view;
  if (phase === "finished") return false;
  if (phase === "drop") return toDrop[player]! > 0;
  if (deal?.answers.includes(null)) return deal.answers[player] === null;
  return current === player;
}

/** A list on wide screens, a row of compact cards on phones. */
export function Players({ room, view }: { room: RoomView<"island">; view: GameView }) {
  const { t } = useI18n();
  const r = t.island;
  return (
    <ul className="relative flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label={t.game.players}>
      {room.seats.map((seat, index) => {
        const points = pointsOf(view, index);
        const note = seat.autoplay ? t.game.standIn : seat.connected ? null : t.lobby.offline;
        return (
          <li
            key={seat.id}
            aria-current={isAwaited(view, index) || undefined}
            style={{ borderColor: isAwaited(view, index) ? playerLine(seat.color) : undefined }}
            className="flex min-w-21 flex-1 flex-col gap-1 rounded-lg border-2 border-transparent bg-card px-2 py-1.5 lg:min-w-0 lg:flex-none lg:px-3 lg:py-2"
          >
            <span className="flex items-center gap-1.5">
              <PlayerBadge {...seat} className="size-5 text-[11px] lg:size-7 lg:text-sm" />
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{seat.name}</span>
              <span className="text-sm font-extrabold tabular-nums lg:text-lg">
                {points}
                <span className="sr-only"> {t.game.points}</span>
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                <span
                  className="block h-full rounded-full transition-[width]"
                  style={{ width: `${Math.min(100, (100 * points) / WINNING_POINTS)}%`, background: playerLine(seat.color) }}
                />
              </span>
              <span
                title={r.goodsCount(view.handSizes[index]!)}
                className="flex items-center gap-1 text-xs font-semibold text-muted-foreground tabular-nums lg:text-sm"
              >
                <PackageIcon className="size-3.5" aria-hidden />
                <span aria-hidden>{view.handSizes[index]}</span>
                <span className="sr-only">{r.goodsCount(view.handSizes[index]!)}</span>
              </span>
            </span>
            {note && <span className="text-xs font-semibold text-muted-foreground">{note}</span>}
          </li>
        );
      })}
    </ul>
  );
}
