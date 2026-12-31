"use client";

import type { SeatView } from "@kj/game";
import {
  getMap,
  isRouteOpen,
  isTunnel,
  paymentOptions,
  routePoints,
  type Card,
  type GameView,
  type Payment,
} from "@kj/game/train";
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
import type { Dictionary } from "@/lib/i18n/id";
import { TrainCard } from "./train-card";

export function RouteDialog({
  view,
  seats,
  routeId,
  onClose,
  onClaim,
}: {
  view: GameView;
  seats: SeatView[];
  routeId: string;
  onClose: () => void;
  onClaim: (payment: Payment) => void;
}) {
  const { t } = useI18n();
  const [showAll, setShowAll] = useState(false);
  const map = getMap(view.mapId);
  const route = map.route.get(routeId)!;
  const obstacle = whyNot(view, seats, routeId, t);

  const options = obstacle ? [] : paymentOptions(view.you.hand, route);
  const simplest = cheapestPerColor(options);
  const shown = showAll ? options : simplest;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={t.close}
        className="max-h-[80dvh] overflow-y-auto max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg leading-tight font-extrabold">
            {map.city.get(route.a)!.name} – {map.city.get(route.b)!.name}
          </DialogTitle>
          <DialogDescription>
            {t.train.route.trains(route.length)}, {t.train.colors[route.color]},{" "}
            {t.train.route.points(routePoints(route.length))}
          </DialogDescription>
        </DialogHeader>
        {isTunnel(view, route) && view.owners[routeId] === undefined && (
          <p className="text-pretty">{t.train.tunnel.routeNote}</p>
        )}
        {obstacle ? (
          <p className="rounded-lg bg-muted px-3 py-2.5 font-medium">{obstacle}</p>
        ) : (
          <div className="flex flex-col gap-2">
            <h3 className="font-bold">{t.train.route.payWith}</h3>
            {shown.map((payment) => (
              <PaymentButton
                key={`${payment.color}-${payment.locos}`}
                payment={payment}
                count={route.length}
                label={t.train.route.pay}
                onClick={() => onClaim(payment)}
              />
            ))}
            {!showAll && options.length > simplest.length && (
              <Button variant="ghost" className="h-10" onClick={() => setShowAll(true)}>
                {t.train.route.moreLocos}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Usually this is all that a player wants to see. Expects the fewest locomotives first. */
export function cheapestPerColor(options: readonly Payment[]): Payment[] {
  return options.filter((option, i) => options.findIndex((o) => o.color === option.color) === i);
}

/** One way to pay `count` cards, shown as the cards themselves. */
export function PaymentButton({
  payment,
  count,
  label,
  onClick,
}: {
  payment: Payment;
  count: number;
  label: (parts: string) => string;
  onClick: () => void;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={label(describe(payment, count, t))}
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-lg border-2 p-2 outline-none hover:border-primary focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring"
    >
      {cardsOf(payment, count).map((card, i) => (
        <TrainCard key={i} card={card} className="w-12 min-w-0 shrink" />
      ))}
    </button>
  );
}

function cardsOf({ color, locos }: Payment, length: number): Card[] {
  return Array.from({ length }, (_, i) => (color && i < length - locos ? color : "loco"));
}

function describe({ color, locos }: Payment, length: number, t: Dictionary): string {
  return [
    color && `${length - locos} ${t.train.colors[color]}`,
    locos > 0 && `${locos} ${t.train.colors.loco}`,
  ]
    .filter(Boolean)
    .join(" + ");
}

/** Why this route cannot be claimed right now, or null when it can. */
function whyNot(
  view: GameView,
  seats: SeatView[],
  routeId: string,
  t: Dictionary,
): string | null {
  const map = getMap(view.mapId);
  const route = map.route.get(routeId)!;
  const { index, hand, offer } = view.you;
  const owner = view.owners[routeId];
  const { trains } = view.players[index]!;

  if (owner !== undefined) return t.train.route.ownedBy(seats[owner]!.name);
  if (!isRouteOpen(map, view.owners, seats.length, index, route)) return t.train.route.laneClosed;
  if (trains < route.length) return t.train.route.notEnoughTrains(trains);
  if (paymentOptions(hand, route).length === 0) {
    return route.color === "any"
      ? t.train.route.needAny(route.length)
      : t.train.route.needColor(route.length, t.train.colors[route.color]);
  }
  if (view.phase !== "playing" || view.current !== index) return t.train.route.notYourTurn;
  if (offer) return t.errors.chooseTicketsFirst;
  if (view.drewCard) return t.train.route.finishDrawing;
  return null;
}
