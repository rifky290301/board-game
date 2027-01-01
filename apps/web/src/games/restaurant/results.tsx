"use client";

import type { RoomView } from "@kj/game";
import { RESTAURANTS, type GameView, type PlayerResult } from "@kj/game/restaurant";
import { PlayAgain } from "@/components/game/play-again";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { House } from "./art/houses";

export function Results({
  room,
  view,
  results,
  open,
  onOpenChange,
}: {
  room: RoomView<"restaurant">;
  view: GameView;
  results: PlayerResult[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.restaurant;
  const winners = results.filter(({ rank }) => rank === 1);
  const title =
    winners.length > 1
      ? r.results.titleTie
      : winners[0]!.player === view.you.index
        ? r.results.titleYou
        : r.results.title(room.seats[winners[0]!.player]!.name);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 text-2xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="sr-only">{t.game.finished}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-2">
          {results.map(({ player, rank, points, gourmet, basic, money }) => {
            const seat = room.seats[player]!;
            const { cuisine } = view.players[player]!;
            return (
              <li
                key={seat.id}
                className={cn("flex gap-3 rounded-xl border p-2.5", rank === 1 && "border-2 border-primary")}
              >
                <House cuisine={cuisine} className={cn("w-20 shrink-0 self-stretch rounded-lg", rank === 1 && "w-26")} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold tabular-nums">{rank}</span>
                    <PlayerBadge {...seat} className="size-6 text-xs" />
                    <span className="min-w-0 flex-1 truncate text-base font-bold">{seat.name}</span>
                    <span className="text-2xl font-extrabold tabular-nums">
                      <span className="sr-only">{r.results.total}: </span>
                      {points}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold">{RESTAURANTS[cuisine].name}</p>
                  <dl className="mt-1 flex flex-wrap gap-x-4 text-[13px]">
                    {(
                      [
                        [r.results.gourmet, gourmet],
                        [r.results.basic, basic],
                        [r.results.money, r.money(money)],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label} className="flex gap-1.5">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="font-bold tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {r.results.showTable}
          </Button>
          <PlayAgain room={room} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
