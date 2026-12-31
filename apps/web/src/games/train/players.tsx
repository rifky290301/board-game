"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/train";
import { CopyIcon, HouseIcon, TicketIcon, TrainFrontIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { useI18n } from "@/lib/i18n";
import { playerColor, playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { PlayerBadge } from "@/components/player-badge";

/** A list on wide screens, a row of compact cards on phones. Each card points out its routes. */
export function Players({
  room,
  view,
  networkOf,
  onToggleNetwork,
}: {
  room: RoomView<"train">;
  view: GameView;
  /** The player whose routes the map points out. */
  networkOf: number | null;
  onToggleNetwork: (player: number) => void;
}) {
  const { t } = useI18n();
  const builders = new Set(Object.values(view.owners));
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
          [TrainFrontIcon, player.trains, t.train.game.trains],
          [CopyIcon, player.handCount, t.train.game.cards],
          [TicketIcon, player.ticketCount, t.train.game.tickets],
          ...(view.stations ? [[HouseIcon, player.stationsLeft, t.train.game.stations] as const] : []),
        ] as const;
        const you = index === view.you.index;
        const title = builders.has(index)
          ? you
            ? t.train.game.networkLabel
            : t.train.game.networkOf(seat.name)
          : you
            ? t.train.game.networkNone
            : t.train.game.networkNoneOf(seat.name);
        return (
          <li
            key={seat.id}
            aria-current={active || undefined}
            className="flex min-w-29 flex-1 lg:min-w-0 lg:flex-none"
          >
            <button
              type="button"
              aria-pressed={networkOf === index}
              title={title}
              disabled={!builders.has(index)}
              onClick={() => onToggleNetwork(index)}
              style={
                {
                  // A little darker than the trains, for the small white texts.
                  "--own": `color-mix(in oklab, ${playerColor(seat.color)}, #000 16%)`,
                  borderColor: active ? playerLine(seat.color) : undefined,
                } as CSSProperties
              }
              className={cn(
                "group flex w-full min-w-0 flex-col gap-1 rounded-lg border-2 border-transparent bg-card px-2 py-1.5 text-left outline-none enabled:cursor-pointer enabled:hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset lg:px-3 lg:py-2",
                "aria-pressed:bg-(--own) aria-pressed:text-white aria-pressed:enabled:hover:bg-(--own)",
                // Keeps the frame of the current player visible around the same colour.
                active && "aria-pressed:shadow-[inset_0_0_0_2px_var(--card)]",
              )}
            >
              <span className="flex w-full items-center gap-1.5">
                <PlayerBadge
                  {...seat}
                  className="size-5 text-[11px] group-aria-pressed:ring-2 group-aria-pressed:ring-white lg:size-7 lg:text-sm"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{seat.name}</span>
                <span className="text-sm font-extrabold tabular-nums lg:text-lg">
                  {player.routePoints}
                  <span className="sr-only"> {t.game.points}</span>
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground group-aria-pressed:text-white lg:gap-x-4 lg:text-sm">
                {stats.map(([Icon, value, label]) => (
                  <span
                    key={label}
                    title={`${value} ${label}`}
                    className={cn(
                      "flex items-center gap-1 font-semibold tabular-nums",
                      label === t.train.game.trains &&
                        value <= 8 &&
                        "text-destructive group-aria-pressed:text-white",
                    )}
                  >
                    <Icon className="size-3 lg:size-3.5" aria-hidden />
                    {value}
                    <span className="sr-only"> {label}</span>
                  </span>
                ))}
              </span>
              {seat.autoplay ? (
                <span className="text-xs font-semibold text-muted-foreground group-aria-pressed:text-white">
                  {t.game.standIn}
                </span>
              ) : (
                !seat.connected && (
                  <span className="text-xs font-semibold text-destructive group-aria-pressed:text-white">
                    {t.lobby.offline}
                  </span>
                )
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
