"use client";

import type { RoomView, SeatView } from "@kj/game";
import type { GameView } from "@kj/game/jengges";
import { PlayerBadge } from "@/components/player-badge";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { plain } from "./moves";
import { handPlace, tablePlace } from "./places";
import { CardBack, MiniCombos } from "./playing-card";

/** More backs than this would only take room. The number next to them is always right. */
const BACKS = 5;

/** Everyone else around the mat, with what they have shown. They sit in the order of the turns. */
export function Rivals({ room, game }: { room: RoomView<"jengges">; game: GameView }) {
  const { t } = useI18n();
  const count = room.seats.length;
  const order = Array.from({ length: count - 1 }, (_, i) => (game.you.index + 1 + i) % count);
  return (
    <ul aria-label={t.game.players} className="flex justify-center gap-1.5 sm:gap-3">
      {order.map((player) => {
        const seat = room.seats[player]!;
        const { total, shown, handCount } = game.players[player]!;
        const active = game.phase === "playing" && game.current === player;
        return (
          <li
            key={seat.id}
            aria-current={active || undefined}
            style={active ? { borderColor: playerLine(seat.color) } : undefined}
            className="flex min-w-0 flex-1 flex-col gap-1 rounded-xl border-3 border-transparent bg-card p-1.5 shadow-sm sm:max-w-64 sm:p-2"
          >
            <span className="flex items-center gap-1.5">
              <PlayerBadge {...seat} className="size-5 text-[11px] sm:size-6 sm:text-xs" />
              <span className="min-w-0 flex-1 truncate text-[13px] font-bold sm:text-sm">{seat.name}</span>
            </span>
            <span className="flex items-center justify-between gap-1">
              <span className="text-base leading-none font-extrabold tabular-nums">
                {plain(total)}
                <span className="sr-only"> {t.game.points}</span>
              </span>
              <span role="img" aria-label={t.jengges.screen.handCount(handCount)} className="flex items-center gap-1 [--face:0.95rem]">
                <span {...handPlace(player)} className="flex -space-x-2">
                  {Array.from({ length: Math.min(handCount, BACKS) }, (_, i) => (
                    <CardBack key={i} />
                  ))}
                </span>
                <span className="text-xs font-bold tabular-nums">{handCount}</span>
              </span>
            </span>
            {shown.length > 0 && <MiniCombos {...tablePlace(player)} combos={shown} className="[--mini:1.15rem] sm:[--mini:1.45rem]" />}
            <SeatState seat={seat} />
          </li>
        );
      })}
    </ul>
  );
}

function SeatState({ seat }: { seat: SeatView }) {
  const { t } = useI18n();
  if (seat.autoplay) return <span className="text-xs font-semibold text-muted-foreground">{t.game.standIn}</span>;
  if (seat.connected) return null;
  return <span className="text-xs font-semibold text-destructive">{t.lobby.offline}</span>;
}
