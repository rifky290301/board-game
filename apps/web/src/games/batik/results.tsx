"use client";

import type { RoomView } from "@kj/game";
import type { GameView, PlayerResult } from "@kj/game/batik";
import { COLUMN_BONUS, MOTIF_BONUS, ROW_BONUS } from "@kj/game/batik";
import { PlayAgain } from "@/components/game/play-again";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Cloth } from "./cloth";

export function Results({
  room,
  game,
  results,
  open,
  onOpenChange,
}: {
  room: RoomView<"batik">;
  game: GameView;
  results: PlayerResult[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.batik.results;
  const winners = results.filter(({ rank }) => rank === 1);
  const title =
    winners.length > 1
      ? r.titleTie
      : winners[0]!.player === game.you.index
        ? r.titleYou
        : r.title(room.seats[winners[0]!.player]!.name);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 text-2xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="sr-only">{t.game.finished}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-2">
          {results.map((result) => {
            const seat = room.seats[result.player]!;
            const bonuses = [
              [r.rows, result.rows, ROW_BONUS],
              [r.columns, result.columns, COLUMN_BONUS],
              [r.motifs, result.motifs, MOTIF_BONUS],
            ] as const;
            return (
              <li key={seat.id} className={cn("rounded-xl border p-3", result.rank === 1 && "border-2 border-primary")}>
                <div className="flex items-center gap-2.5">
                  <span className="w-5 text-lg font-extrabold tabular-nums">{result.rank}</span>
                  <PlayerBadge {...seat} />
                  <span className="min-w-0 flex-1 truncate text-base font-bold">{seat.name}</span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    <span className="sr-only">{r.total}: </span>
                    {result.total}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-4 pl-7.5 [--patch:1.05rem]">
                  <Cloth cloth={game.players[result.player]!.cloth} />
                  <dl className="grid flex-1 grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
                    <dt className="text-muted-foreground">{r.cloth}</dt>
                    <dd className="text-right font-bold tabular-nums">{result.clothPoints}</dd>
                    {bonuses.map(([label, count, worth]) => (
                      <div key={label} className="contents">
                        <dt className="text-muted-foreground">
                          {label} ({count})
                        </dt>
                        <dd className="text-right font-bold tabular-nums">{count > 0 ? `+${count * worth}` : 0}</dd>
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
            {r.showCloth}
          </Button>
          <PlayAgain room={room} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
