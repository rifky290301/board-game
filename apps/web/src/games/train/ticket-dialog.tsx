"use client";

import { getMap, type MapId, type TicketOffer } from "@kj/game/train";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TicketMap } from "./board";
import { TicketPaper, TicketPrint, TicketStops } from "./ticket-paper";

/** Mount with a key per offer, so that each one starts with nothing chosen. */
export function TicketDialog({
  mapId,
  offer,
  open,
  onOpenChange,
  onKeep,
}: {
  mapId: MapId;
  offer: TicketOffer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onKeep: (ticketIds: string[]) => void;
}) {
  const { t } = useI18n();
  const map = getMap(mapId);
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (id: string) =>
    setChosen((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">{t.train.ticketDialog.title}</DialogTitle>
          <DialogDescription>{t.train.ticketDialog.body(offer.minKeep)}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
          {offer.ticketIds.map((id) => {
            const ticket = map.ticket.get(id)!;
            const selected = chosen.includes(id);
            return (
              <button
                key={id}
                type="button"
                role="checkbox"
                aria-checked={selected}
                onClick={() => toggle(id)}
                className={cn(
                  "group block rounded-lg text-left transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  selected && "sm:-translate-y-1",
                )}
              >
                <TicketPaper
                  className={cn(
                    "h-full ticket-tear-x [--notch:8px] [--tear:7rem] sm:ticket-tear-y sm:[--tear:9.5rem]",
                    selected ? "bg-primary [--outline:3px]" : "bg-input group-hover:bg-primary",
                  )}
                  faceClassName="bg-card sm:flex-col"
                >
                  <span className="relative block w-28 shrink-0 overflow-hidden sm:h-38 sm:w-full">
                    <TicketMap mapId={mapId} ticket={ticket} />
                    {/* In the one corner without places, so that it never covers a destination. */}
                    <span
                      className={cn(
                        "absolute bottom-1.25 left-1.25 grid size-5 place-items-center rounded-full border-2 border-primary bg-card sm:bottom-2 sm:left-2.5 sm:size-6.5",
                        selected && "bg-primary text-primary-foreground ring-2 ring-card",
                      )}
                    >
                      {selected && <CheckIcon className="size-3 sm:size-4" strokeWidth={4} />}
                    </span>
                  </span>
                  <span className="relative flex min-w-0 flex-1 items-center gap-2 border-l-2 border-dashed border-input py-3 pr-3.5 pl-4 sm:border-t-2 sm:border-l-0 sm:pl-3.5">
                    <TicketPrint className="right-1 bottom-0.5 h-12" />
                    <TicketStops
                      from={map.city.get(ticket.a)!.name}
                      to={map.city.get(ticket.b)!.name}
                    />
                    <span className="relative flex flex-col items-center leading-none">
                      <span className="text-2xl leading-none font-extrabold tabular-nums">
                        {ticket.points}
                      </span>
                      <span className="mt-0.5 text-xs font-semibold text-muted-foreground">
                        {t.game.points}
                      </span>
                    </span>
                  </span>
                </TicketPaper>
              </button>
            );
          })}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button variant="outline" className="h-11 px-4" onClick={() => onOpenChange(false)}>
            {t.train.ticketDialog.showMap}
          </Button>
          <Button
            className="h-11 px-5 font-bold"
            disabled={chosen.length < offer.minKeep}
            onClick={() => onKeep(chosen)}
          >
            {chosen.length < offer.minKeep
              ? t.train.ticketDialog.keepMin(offer.minKeep)
              : t.train.ticketDialog.keep(chosen.length)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
