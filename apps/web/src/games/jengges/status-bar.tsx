"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/jengges";
import { MenuIcon } from "lucide-react";
import { Countdown } from "@/components/game/countdown";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { describeEvent } from "./activity";
import { isYourTurn } from "./moves";

/** Says whose turn it is and what to do next. */
export function StatusBar({
  room,
  game,
  hint,
  onShowResults,
  onOpenMenu,
}: {
  room: RoomView<"jengges">;
  game: GameView;
  /** What you can do in your own turn. */
  hint: string;
  onShowResults: (() => void) | null;
  /** Phones only: wide screens show the menu beside the table. */
  onOpenMenu: () => void;
}) {
  const { t } = useI18n();
  const s = t.jengges.screen;
  const { deadline, connection } = useGameClient();
  const current = room.seats[game.current]!;
  const myTurn = isYourTurn(game);
  const last = game.log.at(-1);

  const closing = game.outcome?.card != null ? t.jengges.summary.closingCard(t.jengges.cardName(game.outcome.card)) : null;

  let title = myTurn ? t.game.yourTurn : t.game.turnOf(current.name);
  let detail = myTurn ? hint : last ? describeEvent(last, room.seats, t) : "";
  if (game.phase === "scoring") {
    const { summary } = t.jengges;
    const { closer } = game.outcome!;
    title = closer === null ? summary.empty : closer === game.you.index ? summary.closedYou : summary.closed(room.seats[closer]!.name);
    detail = closing ?? s.readyHint;
  } else if (game.phase === "finished") {
    title = t.game.finished;
    detail = closing ?? "";
  }
  if (connection !== "open") detail = t.reconnecting;

  return (
    <div
      role="status"
      className={cn(
        "flex min-h-13 items-center gap-2.5 px-3 py-1.5 lg:px-4",
        myTurn ? "bg-primary text-primary-foreground" : "bg-card",
      )}
    >
      {game.phase === "playing" && <PlayerBadge {...current} className="ring-2 ring-white" />}
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2 leading-tight font-extrabold">
          <span className="truncate">{title}</span>
          <span className={cn("shrink-0 text-xs font-bold", myTurn ? "text-white/85" : "text-muted-foreground")}>
            {s.round(game.round, game.target)}
          </span>
        </p>
        {detail && (
          <p className={cn("truncate text-[13px] leading-tight", myTurn ? "text-white/85" : "text-muted-foreground")}>
            {detail}
          </p>
        )}
      </div>
      {room.seats[game.you.index]!.autoplay && (
        <Button
          variant="secondary"
          className="h-9 px-3 font-bold"
          title={t.game.autoplay}
          onClick={() => gameClient.send({ type: "takeOver" })}
        >
          {t.game.takeOver}
        </Button>
      )}
      {onShowResults && (
        <Button className="h-9 px-3 font-bold" onClick={onShowResults}>
          {t.game.showResults}
        </Button>
      )}
      {deadline !== null && <Countdown deadline={deadline} />}
      <button
        type="button"
        aria-label={t.game.menu}
        onClick={onOpenMenu}
        className="-mr-1 grid size-11 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
      >
        <MenuIcon className="size-5.5" />
      </button>
    </div>
  );
}
