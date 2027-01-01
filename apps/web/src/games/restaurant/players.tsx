"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/restaurant";
import { CarrotIcon, LayersIcon, Trash2Icon, WalletIcon } from "lucide-react";
import { PlayerBadge } from "@/components/player-badge";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { isAwaited } from "./table";

/** A list on wide screens, a row of compact cards on phones. Each card opens that restaurant. */
export function Players({
  room,
  view,
  onLook,
}: {
  room: RoomView<"restaurant">;
  view: GameView;
  onLook: (player: number) => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  return (
    <ul
      // Relative, so that the hidden texts scroll along instead of widening the page.
      className="relative flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible"
      aria-label={t.game.players}
    >
      {room.seats.map((seat, index) => {
        const player = view.players[index]!;
        const awaited = isAwaited(view, index);
        const stats = [
          [CarrotIcon, player.pantry.length, r.screen.ingredients],
          [LayersIcon, player.cardCount, r.screen.actionCards],
          [Trash2Icon, player.garbage, r.screen.garbage],
        ] as const;
        return (
          <li key={seat.id} aria-current={awaited || undefined} className="flex min-w-31 flex-1 lg:min-w-0 lg:flex-none">
            <button
              type="button"
              title={r.screen.look(seat.name)}
              onClick={() => onLook(index)}
              style={{ borderColor: awaited ? playerLine(seat.color) : undefined }}
              className="flex w-full min-w-0 flex-col gap-1 rounded-lg border-2 border-transparent bg-card px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset lg:px-3 lg:py-2"
            >
              <span className="flex w-full items-center gap-1.5">
                <PlayerBadge {...seat} className="size-5 text-[11px] lg:size-7 lg:text-sm" />
                <span className="min-w-0 flex-1 truncate text-sm font-bold">{seat.name}</span>
                <span className="text-sm font-extrabold tabular-nums lg:text-lg">
                  {player.points}
                  <span className="sr-only"> {t.game.points}</span>
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-muted-foreground tabular-nums lg:text-[13px]">
                <span className="flex items-center gap-1 max-lg:w-full" title={r.screen.money}>
                  <WalletIcon className="size-3 lg:size-3.5" aria-hidden />
                  {r.money(player.money)}
                </span>
                {stats.map(([Icon, value, label]) => (
                  <span key={label} title={`${value} ${label}`} className="flex items-center gap-1">
                    <Icon className="size-3 lg:size-3.5" aria-hidden />
                    {value}
                    <span className="sr-only"> {label}</span>
                  </span>
                ))}
              </span>
              {seat.autoplay ? (
                <span className="text-xs font-semibold text-muted-foreground">{t.game.standIn}</span>
              ) : (
                !seat.connected && (
                  <span className="text-xs font-semibold text-destructive">{t.lobby.offline}</span>
                )
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
