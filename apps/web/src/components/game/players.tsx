"use client";

import type { GameView, RoomView } from "@kj/game";
import { CopyIcon, HouseIcon, TicketIcon, TrainFrontIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { PlayerBadge } from "./player-badge";

/** A list on wide screens, a row of compact cards on phones. */
export function Players({ room, view }: { room: RoomView; view: GameView }) {
  const { t } = useI18n();
  return (
    <ul
      // Relative, so that the hidden texts scroll along instead of widening the page.
      className="relative flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible"
      aria-label={t.game.players}
    >
      {room.seats.map((seat, index) => {
        const player = view.players[index]!;
        const active =
          view.phase === "playing" ? view.current === index : player.choosingTickets;
        const stats = [
          [TrainFrontIcon, player.trains, t.game.trains],
          [CopyIcon, player.handCount, t.game.cards],
          [TicketIcon, player.ticketCount, t.game.tickets],
          ...(view.stations ? [[HouseIcon, player.stationsLeft, t.game.stations] as const] : []),
        ] as const;
        return (
          <li
            key={seat.id}
            aria-current={active || undefined}
            className={cn(
              "flex min-w-29 flex-1 flex-col gap-1 rounded-lg border-2 bg-card px-2 py-1.5 lg:min-w-0 lg:flex-none lg:px-3 lg:py-2",
              !active && "border-transparent",
            )}
            style={active ? { borderColor: playerColor(seat.color) } : undefined}
          >
            <div className="flex items-center gap-1.5">
              <PlayerBadge {...seat} className="size-5 text-[11px] lg:size-7 lg:text-sm" />
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{seat.name}</span>
              <span className="text-sm font-extrabold tabular-nums lg:text-lg">
                {player.routePoints}
                <span className="sr-only"> {t.game.points}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground lg:gap-x-4 lg:text-sm">
              {stats.map(([Icon, value, label]) => (
                <span
                  key={label}
                  title={`${value} ${label}`}
                  className={cn(
                    "flex items-center gap-1 font-semibold tabular-nums",
                    label === t.game.trains && value <= 8 && "text-destructive",
                  )}
                >
                  <Icon className="size-3 lg:size-3.5" aria-hidden />
                  {value}
                  <span className="sr-only"> {label}</span>
                </span>
              ))}
            </div>
            {seat.autoplay ? (
              <p className="text-xs font-semibold text-muted-foreground">{t.game.standIn}</p>
            ) : (
              !seat.connected && (
                <p className="text-xs font-semibold text-destructive">{t.lobby.offline}</p>
              )
            )}
          </li>
        );
      })}
    </ul>
  );
}
