"use client";

import type { RoomView } from "@kj/game";
import { MenuIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { describeEvent } from "./activity";
import { PlayerBadge } from "@/components/player-badge";

/** Says whose turn it is and what to do, like the sign above a platform. */
export function StatusBar({
  room,
  canClaim,
  onReopenTickets,
  onShowResults,
  onCancelStation,
  onOpenMenu,
}: {
  room: RoomView<"train">;
  /** Whether the map frames any routes that the player can claim now. */
  canClaim: boolean;
  /** Set while the player is choosing a place for a station. */
  onCancelStation: (() => void) | null;
  onReopenTickets: (() => void) | null;
  onShowResults: (() => void) | null;
  /** Phones only: wide screens show the menu beside the map. */
  onOpenMenu: () => void;
}) {
  const { t } = useI18n();
  const { deadline, connection } = useGameClient();
  const game = room.game!;
  const me = room.seats[game.you.index]!;
  const current = room.seats[game.current]!;
  const myTurn = game.phase === "playing" && game.current === game.you.index;
  const lastEvent = game.log.at(-1);

  let title: string;
  let detail: string;
  // Phones have room for one hint only, and what the frames mean is the harder one to guess.
  let claimHint = "";
  if (game.phase === "finished") {
    title = t.game.finished;
    detail = "";
  } else if (game.phase === "setup") {
    title = t.train.game.choosing;
    const names = room.seats.filter((_, i) => game.players[i]!.choosingTickets).map((s) => s.name);
    detail = game.you.offer ? "" : t.train.game.waitingTickets(names.join(", "));
  } else if (myTurn) {
    if (canClaim && !onCancelStation) claimHint = t.train.game.claimHint;
    title = game.you.offer ? t.train.game.choosing : t.game.yourTurn;
    detail = game.you.offer
      ? ""
      : game.attempt
        ? t.train.game.tunnelHint
        : onCancelStation
          ? t.train.station.chooseHint
          : game.drewCard
            ? t.train.game.secondCardHint
            : game.players[game.you.index]!.stationsLeft > 0
              ? t.train.station.idleHint
              : t.train.game.idleHint;
  } else {
    title = t.game.turnOf(current.name);
    detail = lastEvent ? describeEvent(lastEvent, room.seats, game.mapId, t) : "";
  }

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
        <p className="flex items-center gap-2 leading-tight font-extrabold">
          <span className="truncate">{title}</span>
          {game.finalTurns !== null && game.phase === "playing" && (
            <span className="shrink-0 rounded bg-[#fccf14] px-1.5 text-xs leading-5 text-[#3d3000]">
              {t.train.game.finalRound}
            </span>
          )}
        </p>
        {(connection !== "open" || detail) && (
          <p
            className={cn(
              "truncate text-[13px] leading-tight",
              myTurn ? "text-white/85" : "text-muted-foreground",
            )}
          >
            {connection !== "open" ? (
              t.reconnecting
            ) : claimHint ? (
              <>
                <span className="max-lg:hidden">{detail} </span>
                {claimHint}
              </>
            ) : (
              detail
            )}
          </p>
        )}
      </div>
      {me.autoplay && (
        <Button
          variant="secondary"
          className="h-9 px-3 font-bold"
          title={t.game.autoplay}
          onClick={() => gameClient.send({ type: "takeOver" })}
        >
          {t.game.takeOver}
        </Button>
      )}
      {onReopenTickets && (
        <Button variant="secondary" className="h-9 px-3 font-bold" onClick={onReopenTickets}>
          {t.train.ticketDialog.reopen}
        </Button>
      )}
      {onCancelStation && (
        <Button variant="secondary" className="h-9 px-3 font-bold" onClick={onCancelStation}>
          {t.cancel}
        </Button>
      )}
      {onShowResults && (
        <Button className="h-9 px-3 font-bold" onClick={onShowResults}>
          {t.train.results.showResults}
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

function Countdown({ deadline }: { deadline: number }) {
  const { t } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <span
      role="timer"
      aria-label={t.game.secondsLeft(seconds)}
      className={cn(
        "min-w-10 rounded-md px-1.5 py-0.5 text-center text-xl font-extrabold tabular-nums",
        seconds <= 10 && "bg-destructive text-white dark:bg-[#cf3640]",
      )}
    >
      {seconds}
    </span>
  );
}
