"use client";

import type { RoomView } from "@kj/game";
import { MenuIcon } from "lucide-react";
import { Aura } from "@/components/game/aura";
import { Countdown } from "@/components/game/countdown";
import { Button } from "@/components/ui/button";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { describeEvent } from "./describe-event";
import { isAwaited, isAway } from "./table";

/** Says which part of the day it is, and what there is to do or who everyone waits for. */
export function StatusBar({
  room,
  onReopenChoice,
  onShowResults,
  onOpenMenu,
}: {
  room: RoomView<"restaurant">;
  onReopenChoice: (() => void) | null;
  onShowResults: (() => void) | null;
  /** Phones only: wide screens show the menu beside the markets. */
  onOpenMenu: () => void;
}) {
  const { t } = useI18n();
  const { deadline, connection } = useGameClient();
  const r = t.restaurant;
  const s = r.status;
  const view = room.game!;
  const { index } = view.you;
  const me = view.players[index]!;
  const { autoplay } = room.seats[index]!;
  const yours = isAwaited(view, index);
  const waiting = room.seats.filter((_, i) => i !== index && isAwaited(view, i)).map(({ name }) => name);
  const last = view.log.at(-1);

  const asking = view.offers.find(({ to }) => to === index);
  /** Everything that is new to decide gets the attention again. */
  const reason = [view.day, view.phase, view.you.choice?.id, asking?.id].join();

  let title: string = r.phases[view.phase];
  let detail = "";
  if (view.phase === "finished") {
    title = t.game.finished;
  } else if (!yours) {
    // With many people to wait for, what just happened says more than their names.
    const names = waiting.length === 0 ? s.waitingAll : s.waiting(r.list(waiting));
    detail = view.phase === "shop" && last ? describeEvent(last, room.seats, t) : names;
    if (view.phase === "plan" && me.today.roadblocked) detail = s.roadblocked;
    if (view.auctions.some(({ high }) => high?.player === index)) detail = s.auctionLead;
  } else {
    switch (view.phase) {
      case "chefs":
        detail = s.chefsHint;
        break;
      case "plan":
        detail = s.planHint;
        break;
      case "powers":
        if (isAway(view, index)) {
          title = s.awayTitle;
          detail = me.today.evictedFrom ? s.away(r.places[me.today.evictedFrom]) : "";
        }
        break;
      case "auction":
        title = s.auctionTitle;
        detail = s.auctionHint;
        break;
      case "shop":
        title = me.today.place ? `${title}: ${r.places[me.today.place]}` : title;
        detail = asking
          ? s.offer(room.seats[asking.from]!.name)
          : me.today.place
            ? s.shopHint
            : s.shopNowhere;
        break;
      case "cook":
        title = s.cookTitle;
        detail = s.cookHint;
        break;
    }
  }

  return (
    // Above the board, so that the light falls on it.
    <div className="relative isolate z-10">
      {yours && !autoplay && <Aura key={reason} />}
      <div
        role="status"
        className={cn(
          "flex min-h-13 items-center gap-2.5 px-3 py-1.5 lg:px-4",
          yours ? "bg-primary text-primary-foreground" : "bg-card",
        )}
      >
        {view.phase !== "finished" && view.phase !== "chefs" && (
          <span
            className={cn(
              "shrink-0 rounded-md px-2 py-1 text-center text-[13px] leading-none font-extrabold tabular-nums",
              yours ? "bg-white/20" : "bg-muted",
            )}
          >
            {r.screen.day(view.day)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate leading-tight font-extrabold">{title}</p>
          {(connection !== "open" || detail) && (
            <p
              className={cn(
                "truncate text-[13px] leading-tight",
                yours ? "text-white/85" : "text-muted-foreground",
              )}
            >
              {connection !== "open" ? t.reconnecting : detail}
            </p>
          )}
        </div>
        {autoplay && (
          <Button
            variant="secondary"
            className="h-9 px-3 font-bold"
            title={t.game.autoplay}
            onClick={() => gameClient.send({ type: "takeOver" })}
          >
            {t.game.takeOver}
          </Button>
        )}
        {onReopenChoice && (
          <Button variant="secondary" className="h-9 px-3 font-bold" onClick={onReopenChoice}>
            {r.screen.choices}
          </Button>
        )}
        {onShowResults && (
          <Button className="h-9 px-3 font-bold" onClick={onShowResults}>
            {t.game.showResults}
          </Button>
        )}
        {deadline !== null && view.phase !== "finished" && <Countdown deadline={deadline} />}
        <button
          type="button"
          aria-label={t.game.menu}
          onClick={onOpenMenu}
          className="-mr-1 grid size-11 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
        >
          <MenuIcon className="size-5.5" />
        </button>
      </div>
    </div>
  );
}
