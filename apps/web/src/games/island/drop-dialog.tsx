"use client";

import { goods, safeGoods, total, type GameView } from "@kj/game/island";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { GoodsPicker } from "./goods-row";

/** After a 7, whoever has too much chooses what to lose. */
export function DropDialog({ view }: { view: GameView }) {
  const { t } = useI18n();
  const r = t.island.drop;
  const [dropped, setDropped] = useState(goods);
  const { hand, index } = view.you;
  const left = view.toDrop[index]! - total(dropped);
  return (
    <Dialog open>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{r.title}</DialogTitle>
          <DialogDescription className="text-foreground">{r.body(total(hand), safeGoods(view, index), view.toDrop[index]!)}</DialogDescription>
        </DialogHeader>
        <GoodsPicker
          label={r.title}
          value={dropped}
          // Nothing can be added once there is enough.
          max={left > 0 ? hand : dropped}
          onChange={setDropped}
        />
        <Button
          className="h-11 font-bold"
          disabled={left !== 0}
          onClick={() => gameClient.act({ type: "drop", goods: dropped })}
        >
          {left > 0 ? r.left(left) : r.confirm}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
