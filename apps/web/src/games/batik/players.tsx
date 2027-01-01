"use client";

import type { RoomView, SeatView } from "@kj/game";
import type { GameView } from "@kj/game/batik";
import { PlayerBadge } from "@/components/player-badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { playerLine } from "@/lib/palette";
import { CantingArt } from "./art/canting";
import { PlayerBoard } from "./cloth";
import { justSewn } from "./moves";

/** What happened to the points at the end of the last round. */
export function RoundPoints({ game, player }: { game: GameView; player: number }) {
  const { t } = useI18n();
  const event = justSewn(game).find((each) => each.player === player);
  if (!event) return null;
  const gained = event.sewn.reduce((sum, { points }) => sum + points, 0);
  return (
    <span className="text-xs font-bold whitespace-nowrap tabular-nums">
      <span className="text-done dark:text-[#7fd49a]">+{gained}</span>
      {event.lost > 0 && <span className="text-destructive"> −{event.lost}</span>}
      <span className="sr-only"> {t.batik.screen.lastRound}</span>
    </span>
  );
}

function SeatState({ seat }: { seat: SeatView }) {
  const { t } = useI18n();
  if (seat.autoplay) return <span className="text-xs font-semibold text-muted-foreground">{t.game.standIn}</span>;
  if (seat.connected) return null;
  return <span className="text-xs font-semibold text-destructive">{t.lobby.offline}</span>;
}

function NameLine({ seat, game, player }: { seat: SeatView; game: GameView; player: number }) {
  const { t } = useI18n();
  return (
    <span className="flex w-full items-center gap-1.5">
      <PlayerBadge {...seat} className="size-6 text-xs" />
      <span className="min-w-0 flex-1 truncate text-left text-sm font-bold">{seat.name}</span>
      {game.players[player]!.scraps.includes("canting") && <CantingArt className="size-4.5 shrink-0" />}
      <span className="text-base font-extrabold tabular-nums">
        {game.players[player]!.points}
        <span className="sr-only"> {t.game.points}</span>
      </span>
    </span>
  );
}

/** Wide screens: the whole board of every rival, because that is what you play against. */
export function Rivals({ room, game }: { room: RoomView<"batik">; game: GameView }) {
  const sewn = justSewn(game);
  return (
    <ul className="flex flex-col gap-2">
      {room.seats.map((seat, player) => {
        if (player === game.you.index) return null;
        const active = game.phase === "playing" && game.current === player;
        return (
          <li
            key={seat.id}
            aria-current={active || undefined}
            className="flex flex-col gap-1.5 rounded-xl border-2 border-transparent bg-card p-2"
            style={active ? { borderColor: playerLine(seat.color) } : undefined}
          >
            <NameLine seat={seat} game={game} player={player} />
            <PlayerBoard
              player={game.players[player]!}
              sewn={sewn.find((each) => each.player === player)}
              className="[--patch:1.12rem]"
            />
            <span className="flex gap-2 empty:hidden">
              <RoundPoints game={game} player={player} />
              <SeatState seat={seat} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Phones: a row of names and points. A tap opens the board of that player. */
export function PlayerChips({
  room,
  game,
  onOpen,
}: {
  room: RoomView<"batik">;
  game: GameView;
  onOpen: (player: number) => void;
}) {
  const { t } = useI18n();
  return (
    <ul className="flex gap-1.5" aria-label={t.game.players}>
      {room.seats.map((seat, player) => {
        const active = game.phase === "playing" && game.current === player;
        return (
          <li key={seat.id} aria-current={active || undefined} className="flex min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onOpen(player)}
              style={active ? { borderColor: playerLine(seat.color) } : undefined}
              className="flex w-full min-w-0 flex-col items-start rounded-lg border-2 border-transparent bg-card px-1.5 py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              {/* The points go below the name, which would not fit next to them with four players. */}
              <span className="flex w-full items-center gap-1">
                <PlayerBadge {...seat} className="size-4.5 text-[10px]" />
                <span className="min-w-0 flex-1 truncate text-left text-[13px] font-bold">{seat.name}</span>
              </span>
              <span className="flex w-full items-center gap-1.5">
                <span className="text-base leading-tight font-extrabold tabular-nums">
                  {game.players[player]!.points}
                  <span className="sr-only"> {t.game.points}</span>
                </span>
                <RoundPoints game={game} player={player} />
                {game.players[player]!.scraps.includes("canting") && <CantingArt className="ml-auto size-4.5" />}
              </span>
              <SeatState seat={seat} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function PlayerDialog({
  room,
  game,
  player,
  onClose,
}: {
  room: RoomView<"batik">;
  game: GameView;
  player: number;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const seat = room.seats[player]!;
  const { points } = game.players[player]!;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t.close}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 pr-8 text-lg font-extrabold">
            <PlayerBadge {...seat} />
            {seat.name}
          </DialogTitle>
          <DialogDescription>
            {points} {t.game.points}
          </DialogDescription>
        </DialogHeader>
        <PlayerBoard
          player={game.players[player]!}
          sewn={justSewn(game).find((each) => each.player === player)}
          className="mx-auto [--patch:clamp(1.3rem,7.2vw,1.9rem)]"
        />
      </DialogContent>
    </Dialog>
  );
}
