"use client";

import type { RoomView } from "@kj/game";
import { legalMoves, type GameView } from "@kj/game/batik";
import { GameMenu } from "@/components/game/game-menu";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { RulesDialog } from "./rules-dialog";

export function GameScreen({
  room,
  game,
  onLeave,
}: {
  room: RoomView<"batik">;
  game: GameView;
  onLeave: () => void;
}) {
  const { t } = useI18n();
  const finished = game.phase === "finished";
  const myTurn = !finished && game.current === game.you.index;
  const status = myTurn ? t.game.yourTurn : t.game.turnOf(room.seats[game.current]!.name);
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-5 px-4 py-4">
      <h1 className="text-2xl font-extrabold tracking-tight">{t.games.batik.name}</h1>
      <GameMenu rules={<RulesDialog compact />} finished={finished} onLeave={onLeave} />
      <p>{t.batik.unfinished}</p>
      <p role="status" className="text-lg font-bold">
        {finished ? t.game.finished : status}
      </p>
      <Button
        className="h-12 text-base font-bold"
        disabled={!myTurn}
        onClick={() => gameClient.act(legalMoves(game, game.you.index)[0]!)}
      >
        {t.batik.takeAny}
      </Button>
    </main>
  );
}
