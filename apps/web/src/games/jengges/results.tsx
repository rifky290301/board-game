"use client";

import type { RoomView } from "@kj/game";
import type { GameView, PlayerResult } from "@kj/game/jengges";
import { PlayAgain } from "@/components/game/play-again";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { plain } from "./moves";
import { Scoreboard } from "./scoreboard";

export function Results({
  room,
  game,
  results,
  open,
  onOpenChange,
}: {
  room: RoomView<"jengges">;
  game: GameView;
  results: PlayerResult[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const r = t.jengges.results;
  const winners = results.filter(({ rank }) => rank === 1);
  const title =
    winners.length > 1
      ? r.titleTie
      : winners[0]!.player === game.you.index
        ? r.titleYou
        : r.title(room.seats[winners[0]!.player]!.name);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-2xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="sr-only">{t.game.finished}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-2">
          {results.map(({ player, rank, total, closes }) => {
            const seat = room.seats[player]!;
            return (
              <li key={seat.id} className={cn("flex items-center gap-2.5 rounded-xl border p-3", rank === 1 && "border-2 border-primary")}>
                <span className="w-5 text-lg font-extrabold tabular-nums">{rank}</span>
                <PlayerBadge {...seat} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-base font-bold">{seat.name}</span>
                  <span className="text-[13px] text-muted-foreground">{r.closes(closes)}</span>
                </span>
                <span className="text-2xl font-extrabold tabular-nums">
                  {plain(total)}
                  <span className="sr-only"> {t.game.points}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <Scoreboard room={room} game={game} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {r.showTable}
          </Button>
          <PlayAgain room={room} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
