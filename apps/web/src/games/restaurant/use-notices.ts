import type { SeatView } from "@kj/game";
import type { GameView, LogEntry } from "@kj/game/restaurant";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { describeEvent } from "./describe-event";

/** Everyone acts at once, so what happens to you would be easy to miss in the log. */
export function useNotices(view: GameView, seats: SeatView[]) {
  const { t } = useI18n();
  const heard = useRef(view.log.at(-1)?.seq ?? 0);
  useEffect(() => {
    const { index } = view.you;
    const concernsYou = (event: LogEntry) =>
      (event.type === "hit" && event.target === index) ||
      (event.type === "trade" && (event.player === index || event.partner === index)) ||
      (event.type === "auction" && event.player === index);
    for (const event of view.log) {
      if (event.seq > heard.current && concernsYou(event)) {
        toast(describeEvent(event, seats, t), { id: `log-${event.seq}` });
      }
    }
    heard.current = view.log.at(-1)?.seq ?? heard.current;
  }, [view, seats, t]);
}
