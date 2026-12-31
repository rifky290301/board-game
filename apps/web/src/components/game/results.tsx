"use client";

import { getMap, type PlayerResult, type RoomView } from "@kj/game";
import { CheckIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { routeEnds } from "./activity";
import { PlayerBadge } from "./player-badge";

export function Results({
  room,
  mapId,
  results,
  youIndex,
  open,
  onOpenChange,
}: {
  room: RoomView;
  mapId: string;
  results: PlayerResult[];
  youIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const map = getMap(mapId);
  const winners = results.filter((r) => r.rank === 1);
  const host = room.seats.find((s) => s.id === room.hostId);
  const title =
    winners.length > 1
      ? t.results.titleTie
      : winners[0]!.player === youIndex
        ? t.results.titleYou
        : t.results.title(room.seats[winners[0]!.player]!.name);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t.close}
        className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-xl"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="sr-only">{t.game.finished}</DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-2">
          {results.map((result) => {
            const seat = room.seats[result.player]!;
            const parts = [
              [t.results.routes, result.routePoints],
              [t.results.tickets, result.ticketPoints],
              ...(room.stations ? [[t.results.stations, result.stationPoints] as const] : []),
              [t.results.longest, result.longestPathBonus],
            ] as const;
            const borrowed = result.borrowed.map((loan) => routeEnds(mapId, loan.routeId).join(" – "));
            return (
              <li
                key={seat.id}
                className={cn("rounded-xl border p-3", result.rank === 1 && "border-2 border-primary")}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-5 text-lg font-extrabold tabular-nums">{result.rank}</span>
                  <PlayerBadge {...seat} />
                  <span className="min-w-0 flex-1 truncate text-base font-bold">{seat.name}</span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    <span className="sr-only">{t.results.total}: </span>
                    {result.total}
                  </span>
                </div>
                <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 pl-7.5">
                  {parts.map(([label, value]) => (
                    <div key={label} className="flex gap-1.5">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-bold tabular-nums">{value > 0 ? `+${value}` : value}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-2 flex flex-wrap gap-1.5 pl-7.5">
                  {result.tickets.map(({ id, completed }) => {
                    const ticket = map.ticket.get(id)!;
                    const Icon = completed ? CheckIcon : XIcon;
                    return (
                      <li
                        key={id}
                        className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[13px]"
                      >
                        <Icon
                          className={cn("size-3.5", completed ? "text-[#1b7434]" : "text-destructive")}
                          strokeWidth={3}
                          aria-hidden
                        />
                        <span className="sr-only">
                          {completed ? t.results.done : t.results.failed}:
                        </span>
                        {map.city.get(ticket.a)!.name} – {map.city.get(ticket.b)!.name}
                        <b className="tabular-nums">{ticket.points}</b>
                      </li>
                    );
                  })}
                </ul>
                {borrowed.length > 0 && (
                  <p className="mt-2 pl-7.5 text-[13px] text-muted-foreground">
                    {t.results.borrowed(borrowed.join(", "))}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {t.results.showMap}
          </Button>
          {room.hostId === room.youId ? (
            <Button
              className="h-11 px-5 font-bold"
              onClick={() => gameClient.send({ type: "backToLobby" })}
            >
              {t.results.again}
            </Button>
          ) : (
            <p className="text-muted-foreground">{t.results.waitHost(host?.name ?? "")}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
