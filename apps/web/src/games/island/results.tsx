"use client";

import type { RoomView } from "@kj/game";
import type { Result } from "@kj/game/island";
import { PlayAgain } from "@/components/game/play-again";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { playerColor } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { Medal } from "./art/cards";
import { PieceArt } from "./art/pieces";

export function Results({
  room,
  results,
  youIndex,
  open,
  onOpenChange,
}: {
  room: RoomView<"island">;
  results: Result[];
  youIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.island;
  const winner = results[0]!.player;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold">
            {winner === youIndex ? r.results.youWin : r.results.wins(room.seats[winner]!.name)}
          </DialogTitle>
          <DialogDescription className="sr-only">{t.game.finished}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-2">
          {results.map(({ player, rank, points, villages, towns, roads, bonuses }) => {
            const seat = room.seats[player]!;
            const built = [
              ["village", villages],
              ["town", towns],
              ["road", roads],
            ] as const;
            return (
              <li key={seat.id} className={cn("rounded-xl border p-3", rank === 1 && "border-2 border-primary")}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 text-lg font-extrabold tabular-nums">{rank}</span>
                  <PlayerBadge {...seat} />
                  <span className="min-w-0 flex-1 truncate text-base font-bold">{seat.name}</span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    {points}
                    <span className="sr-only"> {t.game.points}</span>
                  </span>
                </div>
                <ul className="mt-1 flex flex-wrap gap-x-4 pl-7.5">
                  {built.map(([piece, count]) => (
                    <li key={piece} className="flex items-center gap-1 text-sm font-bold" title={r.pieces[piece]}>
                      <PieceArt piece={piece} color={playerColor(seat.color)} className="size-7" />
                      {count}
                      <span className="sr-only"> {r.pieces[piece]}</span>
                    </li>
                  ))}
                  {bonuses.map((bonus) => (
                    <li key={bonus} className="flex items-center gap-1.5 text-sm font-bold">
                      <Medal bonus={bonus} className="size-6" />
                      {r.bonuses[bonus].name}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {r.results.showIsland}
          </Button>
          <PlayAgain room={room} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
