"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/restaurant";
import { CarrotIcon, LayersIcon, Trash2Icon, WalletIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { PlayerFace } from "./player-face";
import { isAwaited } from "./table";

const small = "flex items-center text-xs font-semibold text-muted-foreground tabular-nums lg:text-[13px]";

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
          <li key={seat.id} aria-current={awaited || undefined} className="flex min-w-34 flex-1 lg:min-w-0 lg:flex-none">
            <button
              type="button"
              title={r.screen.look(seat.name)}
              onClick={() => onLook(index)}
              style={{ borderColor: awaited ? playerLine(seat.color) : undefined }}
              className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] content-start gap-x-1.5 rounded-lg border-2 border-transparent bg-card px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset lg:gap-x-2.5 lg:p-2 lg:pr-3"
            >
              <PlayerFace portrait seat={seat} chef={player.chef} className="row-span-2 size-9 self-center lg:row-span-3 lg:size-14" />
              <span className="truncate text-sm font-bold max-lg:col-span-2">{seat.name}</span>
              {/* A phone has no room for it beside the name, so there it comes after the money. */}
              <span className="text-right text-base leading-5 font-extrabold tabular-nums max-lg:order-1 lg:text-lg lg:leading-6">
                {player.points}
                <span className="sr-only"> {t.game.points}</span>
              </span>
              <span className={cn(small, "gap-1 whitespace-nowrap lg:col-span-2")} title={r.screen.money}>
                <WalletIcon className="hidden size-3.5 lg:block" aria-hidden />
                {r.money(player.money)}
              </span>
              <span className={cn(small, "order-2 col-span-3 gap-2 max-lg:pt-0.5 lg:col-span-2")}>
                {stats.map(([Icon, value, label]) => (
                  <span key={label} title={`${value} ${label}`} className="flex items-center gap-1">
                    <Icon className="size-3 lg:size-3.5" aria-hidden />
                    {value}
                    <span className="sr-only"> {label}</span>
                  </span>
                ))}
              </span>
              {seat.autoplay ? (
                <span className="order-3 col-span-3 text-xs font-semibold text-muted-foreground">{t.game.standIn}</span>
              ) : (
                !seat.connected && (
                  <span className="order-3 col-span-3 text-xs font-semibold text-destructive">{t.lobby.offline}</span>
                )
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
