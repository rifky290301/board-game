"use client";

import {
  borrowRoutes,
  getMap,
  isConnected,
  routesOf,
  type GameView,
  type Ticket,
} from "@kj/game";
import { CheckIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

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
            className={cn(
              "flex min-h-11 w-full items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-left text-sm outline-none hover:border-input focus-visible:ring-3 focus-visible:ring-ring lg:min-h-9",
              ticket.done && "text-muted-foreground",
              focus === ticket.id &&
                "border-primary bg-primary text-primary-foreground hover:border-primary",
            )}
          >
            <span className="flex-1 leading-tight font-semibold">
              {map.city.get(ticket.a)!.name} – {map.city.get(ticket.b)!.name}
            </span>
            {ticket.done && (
              <>
                <CheckIcon
                  className={cn("size-4", focus !== ticket.id && "text-[#1b7434]")}
                  strokeWidth={3}
                  aria-hidden
                />
                <span className="sr-only">{t.game.ticketDone}</span>
              </>
            )}
            <span className="font-extrabold tabular-nums">{ticket.points}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
