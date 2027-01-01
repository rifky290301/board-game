"use client";

import { goods, isValidDeal, marketRate, RESOURCES, type GameView, type Resource } from "@kj/game/island";
import { ArrowRightIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GoodsPicture } from "./goods-picture";
import { GoodsPicker, GoodsTile } from "./goods-row";

const MOST_ASKED = 5;
const ANYTHING = goods(Object.fromEntries(RESOURCES.map((resource) => [resource, MOST_ASKED])));

/** At the market for a fixed rate, or with the other players for whatever they accept. */
export function TradeDialog({ view, onClose }: { view: GameView; onClose: () => void }) {
  const { t } = useI18n();
  const r = t.island;
  const { hand, index } = view.you;
  const [sell, setSell] = useState<Resource | null>(null);
  const [give, setGive] = useState(goods);
  const [take, setTake] = useState(goods);
  const rate = (resource: Resource) => marketRate(view, index, resource);
  // What was sold may have run out by now.
  const selling = sell && hand[sell] >= rate(sell) ? sell : null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close} className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{r.trade.title}</DialogTitle>
          <DialogDescription className="sr-only">{r.trade.marketHint}</DialogDescription>
        </DialogHeader>

        <section className="flex flex-col gap-2">
          <h3 className="font-extrabold">{r.trade.market}</h3>
          <p className="text-sm text-muted-foreground">{r.trade.marketHint}</p>
          <Choices
            label={r.trade.give}
            text={(resource) => `${rate(resource)}×`}
            enabled={(resource) => hand[resource] >= rate(resource)}
            value={selling}
            onPick={setSell}
          />
          {selling && (
            <>
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <ArrowRightIcon className="size-4" />
                {r.trade.chooseTake(rate(selling), r.resources[selling])}
              </p>
              <Choices
                label={r.trade.take}
                text={() => "1×"}
                enabled={(resource) => resource !== selling}
                value={null}
                onPick={(resource) => gameClient.act({ type: "market", give: selling, take: resource })}
              />
            </>
          )}
        </section>

        <section className="flex flex-col gap-2 border-t pt-4">
          <h3 className="font-extrabold">{r.trade.players}</h3>
          <p className="text-sm font-bold">{r.trade.give}</p>
          <GoodsPicker label={r.trade.give} value={give} max={hand} onChange={setGive} />
          <p className="text-sm font-bold">{r.trade.take}</p>
          <GoodsPicker label={r.trade.take} value={take} max={ANYTHING} onChange={setTake} />
          <Button
            className="h-11 font-bold"
            disabled={view.dealsLeft === 0 || !isValidDeal(give, take)}
            onClick={() => {
              gameClient.act({ type: "propose", give, take });
              onClose();
            }}
          >
            {r.trade.propose}
          </Button>
          <p className="text-center text-sm text-muted-foreground">{r.trade.left(view.dealsLeft)}</p>
        </section>
      </DialogContent>
    </Dialog>
  );
}

function Choices({
  label,
  text,
  enabled,
  value,
  onPick,
}: {
  label: string;
  text: (resource: Resource) => string;
  enabled: (resource: Resource) => boolean;
  value: Resource | null;
  onPick: (resource: Resource) => void;
}) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={label} className="grid grid-cols-5 gap-1.5">
      {RESOURCES.map((resource) => (
        <button
          key={resource}
          type="button"
          disabled={!enabled(resource)}
          aria-pressed={value === resource}
          aria-label={`${text(resource)} ${t.island.resources[resource]}`}
          onClick={() => onPick(resource)}
          className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-35 aria-pressed:ring-3 aria-pressed:ring-primary"
        >
          <GoodsTile resource={resource} className={cn("overflow-hidden", enabled(resource) && "hover:brightness-95")}>
            <GoodsPicture resource={resource} className="h-12 w-full" />
            <span className="text-sm leading-6 font-extrabold">{text(resource)}</span>
          </GoodsTile>
        </button>
      ))}
    </div>
  );
}
