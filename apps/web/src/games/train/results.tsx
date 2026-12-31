"use client";

import type { RoomView } from "@kj/game";
import { getMap, type MapId, type PlayerResult } from "@kj/game/train";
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
import { PlayerBadge } from "@/components/player-badge";
import { TicketPaper } from "./ticket-paper";

export function Results({
  room,
  mapId,
  results,
  youIndex,
  open,
  onOpenChange,
}: {
  room: RoomView<"train">;
  mapId: MapId;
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
      ? t.train.results.titleTie
      : winners[0]!.player === youIndex
        ? t.train.results.titleYou
        : t.train.results.title(room.seats[winners[0]!.player]!.name);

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
              [t.train.results.routes, result.routePoints],
              [t.train.results.tickets, result.ticketPoints],
              ...(room.settings.stations ? [[t.train.results.stations, result.stationPoints] as const] : []),
              [t.train.results.longest, result.longestPathBonus],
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
                    <span className="sr-only">{t.train.results.total}: </span>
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
                      <li key={id} className="text-[13px]">
                        <TicketPaper
                          className={cn(
                            "ticket-tear-x [--corner:var(--radius-md)] [--notch:4px] [--tear:calc(100%-3.125rem)]",
                            completed ? "bg-done" : "bg-input",
                          )}
                          faceClassName="bg-card"
                        >
                          <span className="py-1 pr-2 pl-2.5 leading-tight font-semibold">
                            <span className="sr-only">
                              {completed ? t.train.results.done : t.train.results.failed}:
                            </span>
                            {map.city.get(ticket.a)!.name} – {map.city.get(ticket.b)!.name}
                          </span>
                          <span
                            className={cn(
                              "ml-auto flex w-12.5 shrink-0 items-center justify-center gap-0.5 border-l-2 border-dashed border-card pr-0.5 font-extrabold tabular-nums",
                              completed ? "bg-done text-white" : "bg-muted text-destructive",
                            )}
                          >
                            <Icon className="size-3.5" strokeWidth={3.5} aria-hidden />
                            {ticket.points}
                          </span>
                        </TicketPaper>
                      </li>
                    );
                  })}
                </ul>
                {borrowed.length > 0 && (
                  <p className="mt-2 pl-7.5 text-[13px] text-muted-foreground">
                    {t.train.results.borrowed(borrowed.join(", "))}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {t.train.results.showMap}
          </Button>
          {room.hostId === room.youId ? (
            <Button
              className="h-11 px-5 font-bold"
              onClick={() => gameClient.send({ type: "backToLobby" })}
            >
              {t.train.results.again}
            </Button>
          ) : (
            <p className="text-muted-foreground">{t.train.results.waitHost(host?.name ?? "")}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
