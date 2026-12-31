"use client";

import type { SeatView } from "@kj/game";
import {
  getMap,
  paymentOptions,
  rivalRoutesAt,
  stationPrice,
  type GameView,
  type Payment,
} from "@kj/game/train";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { routeEnds } from "./activity";
import { cheapestPerColor, PaymentButton } from "./route-dialog";

/** Shows what a station in this place could borrow, and lets you pay for it. */
export function StationDialog({
  view,
  seats,
  cityId,
  onClose,
  onBuild,
}: {
  view: GameView;
  seats: SeatView[];
  cityId: string;
  onClose: () => void;
  onBuild: (payment: Payment) => void;
}) {
  const { t } = useI18n();
  const map = getMap(view.mapId);
  const { index, hand } = view.you;
  const price = stationPrice(view.players[index]!.stationsLeft);
  const rivals = rivalRoutesAt(map, view.owners, index, cityId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={t.close}
        className="max-h-[80dvh] overflow-y-auto max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg leading-tight font-extrabold">
            {t.train.station.title(map.city.get(cityId)!.name)}
          </DialogTitle>
          <DialogDescription>{t.train.station.cost(price.length)}</DialogDescription>
        </DialogHeader>
        <section>
          <h3 className="font-bold">{t.train.station.borrow}</h3>
          {rivals.length > 0 ? (
            <>
              <ul className="mt-1 flex flex-col gap-1">
                {rivals.map((route) => {
                  const owner = seats[view.owners[route.id]!]!;
                  return (
                    <li key={route.id} className="flex items-center gap-2">
                      <span
                        className="h-2 w-5 shrink-0 rounded-full"
                        style={{ background: playerLine(owner.color) }}
                        aria-hidden
                      />
                      {t.train.station.route(...routeEnds(view.mapId, route.id), owner.name)}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                {t.train.station.borrowHint}
              </p>
            </>
          ) : (
            <p className="text-pretty text-muted-foreground">{t.train.station.borrowNone}</p>
          )}
        </section>
        <section>
          <h3 className="font-bold">{t.train.route.payWith}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {cheapestPerColor(paymentOptions(hand, price)).map((payment) => (
              <PaymentButton
                key={`${payment.color}-${payment.locos}`}
                payment={payment}
                count={price.length}
                label={t.train.station.pay}
                onClick={() => onBuild(payment)}
              />
            ))}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
