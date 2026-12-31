"use client";

import {
  borrowRoutes,
  getMap,
  isConnected,
  routesOf,
  type GameView,
  type Ticket,
} from "@kj/game/train";
import { CheckIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TicketPaper, TicketPrint, TicketStops } from "./ticket-paper";

export function ownTickets(view: GameView): (Ticket & { done: boolean })[] {
  const map = getMap(view.mapId);
  const { index, tickets } = view.you;
  const routes = [
    ...routesOf(map, view.owners, index),
    ...borrowRoutes(map, view, index, tickets).map((loan) => loan.route),
  ];
  return tickets
    .map((id) => {
      const ticket = map.ticket.get(id)!;
      return { ...ticket, done: isConnected(routes, ticket.a, ticket.b) };
    })
    .sort((x, y) => Number(x.done) - Number(y.done) || y.points - x.points);
}

/** Your tickets. Choosing one points out its two places on the map. */
export function Tickets({
  view,
  focus,
  onFocus,
}: {
  view: GameView;
  focus: string | null;
  onFocus: (ticketId: string | null) => void;
}) {
  const { t } = useI18n();
  const map = getMap(view.mapId);
  return (
    <ul className="flex flex-col gap-1.5">
      {ownTickets(view).map((ticket) => (
        <li key={ticket.id}>
          <button
            type="button"
            aria-pressed={focus === ticket.id}
            onClick={() => onFocus(focus === ticket.id ? null : ticket.id)}
            className="group block w-full rounded-lg text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <TicketPaper
              className={cn(
                "ticket-tear-x [--tear:calc(100%-3.25rem)]",
                focus === ticket.id
                  ? "bg-primary"
                  : ticket.done
                    ? "bg-done"
                    : "bg-input group-hover:bg-primary",
              )}
              faceClassName={cn(
                "bg-card",
                ticket.done && "bg-done-soft",
                focus === ticket.id && "bg-primary text-primary-foreground",
              )}
            >
              <span className="relative flex min-w-0 flex-1 px-3 py-2">
                <TicketPrint className="right-1 bottom-0 h-9" />
                <TicketStops from={map.city.get(ticket.a)!.name} to={map.city.get(ticket.b)!.name} />
              </span>
              <span
                className={cn(
                  "flex w-13 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-card bg-primary leading-none text-primary-foreground",
                  ticket.done && "border-done-soft bg-done",
                  focus === ticket.id && "border-primary bg-card text-card-foreground",
                )}
              >
                {ticket.done && (
                  <>
                    <CheckIcon className="mb-0.5 size-4" strokeWidth={3.5} aria-hidden />
                    <span className="sr-only">{t.train.game.ticketDone}</span>
                  </>
                )}
                <span className="text-lg leading-none font-extrabold tabular-nums">
                  {ticket.points}
                </span>
                <span className={cn("mt-0.5 text-[11px] font-semibold", ticket.done && "sr-only")}>
                  {t.game.points}
                </span>
              </span>
            </TicketPaper>
          </button>
        </li>
      ))}
    </ul>
  );
}
