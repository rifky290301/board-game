"use client";

import {
  getMap,
  raisesTunnel,
  tunnelOptions,
  type GameView,
  type LogEntry,
  type Payment,
} from "@kj/game/train";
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
import { routeEnds } from "./activity";
import { PaymentButton } from "./route-dialog";
import { TrainCard } from "./train-card";

export type TunnelEvent = Extract<LogEntry, { type: "tunnel" }>;

/** Shows the cards that your tunnel turned over, and asks for the surcharge if there is one. */
export function TunnelDialog({
  view,
  event,
  deciding,
  onPay,
  onLeave,
  onClose,
}: {
  view: GameView;
  event: TunnelEvent;
  /** The game is waiting for you to pay or give up. */
  deciding: boolean;
  onPay: (payment: Payment) => void;
  onLeave: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { attempt } = view;
  const route = getMap(view.mapId).route.get(event.routeId)!;
  const claimed = view.owners[event.routeId] === event.player;
  const outcome = !claimed ? t.train.tunnel.failed : event.extra === 0 ? t.train.tunnel.free : t.train.tunnel.paid;

  return (
    <Dialog open onOpenChange={(open) => !open && !deciding && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[80dvh] overflow-y-auto max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0"
      >
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight font-extrabold">
            {t.train.tunnel.title(...routeEnds(view.mapId, event.routeId))}
          </DialogTitle>
          <DialogDescription className="sr-only">{t.train.tunnel.revealed}</DialogDescription>
        </DialogHeader>
        <ul className="flex justify-center gap-3" aria-label={t.train.tunnel.revealed}>
          {event.revealed.map((card, i) => {
            const costs = raisesTunnel(card, event.color);
            return (
              <li
                key={i}
                className="flex w-20 animate-deal flex-col items-center gap-1 text-sm leading-tight"
                style={{ animationDelay: `${i * 220}ms` }}
              >
                <TrainCard card={card} className={cn("w-full", !costs && "opacity-40")} />
                <span className={costs ? "font-bold" : "text-muted-foreground"}>
                  {t.train.colors[card]}
                </span>
                {costs && <span className="text-base leading-none font-extrabold">+1</span>}
              </li>
            );
          })}
        </ul>
        {event.extra > 0 && <p className="font-bold text-pretty">{t.train.tunnel.extra(event.extra)}</p>}
        {deciding && attempt ? (
          <>
            <div className="flex flex-col gap-2">
              <h3 className="font-bold">{t.train.tunnel.payWith}</h3>
              {tunnelOptions(view.you.hand, route, attempt).map((payment) => (
                <PaymentButton
                  key={`${payment.color}-${payment.locos}`}
                  payment={payment}
                  count={attempt.extra}
                  label={t.train.tunnel.pay}
                  onClick={() => onPay(payment)}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 border-t pt-3">
              <p className="text-sm text-pretty text-muted-foreground">{t.train.tunnel.leaveHint}</p>
              <Button variant="outline" className="h-11 font-bold" onClick={onLeave}>
                {t.train.tunnel.leave}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-pretty">{outcome}</p>
            <Button className="h-11 font-bold" onClick={onClose}>
              {t.train.tunnel.done}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
