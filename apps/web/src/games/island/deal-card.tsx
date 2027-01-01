import type { SeatView } from "@kj/game";
import type { GameView } from "@kj/game/island";
import { CheckIcon, EllipsisIcon, XIcon } from "lucide-react";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { GoodsList } from "./goods-row";

/** The offer that lies on the table, with what everyone thinks of it. */
export function DealCard({ view, seats }: { view: GameView; seats: SeatView[] }) {
  const { t } = useI18n();
  const r = t.island.trade;
  const { deal, current, you } = view;
  if (!deal) return null;
  const own = current === you.index;
  const answer = (agree: boolean) => gameClient.act({ type: "answer", dealId: deal.id, agree });
  const close = (partner: number | null) => gameClient.act({ type: "closeDeal", dealId: deal.id, partner });
  return (
    <section
      aria-label={r.offer}
      className="absolute inset-x-2 bottom-2 z-10 mx-auto flex max-w-md animate-deal flex-col gap-2.5 rounded-xl border-2 border-primary bg-card p-3 shadow-lg"
    >
      <p className="font-extrabold">{own ? r.yourOffer : r.offerOf(seats[current]!.name)}</p>
      <dl className="grid grid-cols-2 gap-2">
        {/* Seen from whoever reads it. */}
        {[
          [r.youGive, own ? deal.give : deal.take],
          [r.youGet, own ? deal.take : deal.give],
        ].map(([label, goods]) => (
          <div key={label as string} className="rounded-lg bg-muted px-2.5 py-1.5">
            <dt className="text-xs font-semibold text-muted-foreground">{label as string}</dt>
            <dd className="text-lg">
              <GoodsList goods={goods as typeof deal.give} />
            </dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col gap-1.5">
        {seats.map((seat, player) => {
          if (player === current) return null;
          const agree = deal.answers[player];
          const Icon = agree === null ? EllipsisIcon : agree ? CheckIcon : XIcon;
          const state = agree === null ? r.thinking : agree ? r.agrees : r.declines;
          return (
            <li key={seat.id} className="flex min-h-8 items-center gap-2 text-sm">
              <PlayerBadge {...seat} className="size-6 text-xs" />
              <span className="min-w-0 flex-1 truncate font-bold">{seat.name}</span>
              {own && agree ? (
                <Button className="h-9 px-3 font-bold" onClick={() => close(player)}>
                  {r.accept}
                </Button>
              ) : (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Icon className="size-4" aria-hidden />
                  {state}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {own ? (
        <Button variant="outline" className="h-10 font-bold" onClick={() => close(null)}>
          {r.withdraw}
        </Button>
      ) : (
        deal.answers[you.index] === null && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="h-11 font-bold" onClick={() => answer(false)}>
              {r.decline}
            </Button>
            <Button className="h-11 font-bold" onClick={() => answer(true)}>
              {r.agree}
            </Button>
          </div>
        )
      )}
    </section>
  );
}
