"use client";

import type { RoomView } from "@kj/game";
import type { GameView } from "@kj/game/island";
import { MenuIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Countdown } from "@/components/game/countdown";
import { PlayerBadge } from "@/components/player-badge";
import { Button } from "@/components/ui/button";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { describeEvent } from "./activity";
import { Dice } from "./dice";
import { isAwaited } from "./players";

/** Says whose turn it is and what to do. */
export function StatusBar({
  room,
  game,
  hint,
  onOpenMenu,
  children,
}: {
  room: RoomView<"island">;
  /** The game as far as the player has seen it. */
  game: GameView;
  /** What the player has to do now. */
  hint: string | null;
  /** Phones only: wide screens show the menu beside the map. */
  onOpenMenu: () => void;
  /** Buttons for right now. */
  children: ReactNode;
}) {
  const { t } = useI18n();
  const { deadline, connection } = useGameClient();
  const me = room.seats[game.you.index]!;
  const current = room.seats[game.current]!;
  const finished = game.phase === "finished";
  const awaited = isAwaited(game, game.you.index);
  const last = game.log.at(-1);
  const title = finished
    ? t.game.finished
    : game.current === game.you.index
      ? t.game.yourTurn
      : t.game.turnOf(current.name);
  const detail = hint ?? (last ? describeEvent(last, room.seats, t) : "");
  return (
    <div
      role="status"
      className={cn(
        "flex min-h-13 items-center gap-2.5 px-3 py-1.5 lg:px-4",
        awaited ? "bg-primary text-primary-foreground" : "bg-card",
      )}
    >
      {!finished && <PlayerBadge {...current} className="ring-2 ring-white" />}
      <div className="min-w-0 flex-1">
        <p className="truncate leading-tight font-extrabold">{title}</p>
        <p className={cn("line-clamp-2 text-[13px] leading-tight", awaited ? "text-white/85" : "text-muted-foreground")}>
          {connection === "open" ? detail : t.reconnecting}
        </p>
      </div>
      {game.dice && <Dice key={game.turn} dice={game.dice} />}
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
      {children}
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
