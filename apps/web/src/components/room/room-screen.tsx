"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CardMapContext } from "@/components/game/card-scene";
import { GameScreen } from "@/components/game/game-screen";
import { Button, buttonVariants } from "@/components/ui/button";
import { useErrorToasts } from "@/hooks/use-error-toasts";
import { usePlayerName } from "@/hooks/use-player-name";
import { gameClient, useGameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";
import { Lobby } from "./lobby";
import { NameField } from "./name-field";

export function RoomScreen({ code }: { code: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const { room, closed } = useGameClient();
  const player = usePlayerName();
  // null until this device's saved seat has been looked up.
  const [hasSeat, setHasSeat] = useState<boolean | null>(null);
  useErrorToasts();

  useEffect(() => {
    // Deferred, because resuming updates the store that this component reads.
    const task = setTimeout(() => setHasSeat(gameClient.resume(code)));
    return () => clearTimeout(task);
  }, [code]);

  const leave = () => {
    gameClient.leave();
    router.push("/");
  };

  if (room?.code === code) {
    return room.game ? (
      <CardMapContext value={room.game.mapId}>
        <GameScreen room={room} game={room.game} onLeave={leave} />
      </CardMapContext>
    ) : (
      <Lobby room={room} onLeave={leave} />
    );
  }

  const ended = closed?.code === code ? closed.reason : null;
  if (hasSeat === null || (hasSeat && !ended)) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <p role="status" className="font-semibold">
          {t.loading}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-5 px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{t.room.joinTitle(code)}</h1>
      {ended && <p className="rounded-lg bg-card px-3 py-2.5 font-medium">{t.closed[ended]}</p>}
      {ended === "replaced" ? (
        <Button
          className="h-12 text-base font-bold"
          onClick={() => setHasSeat(gameClient.resume(code))}
        >
          {t.room.playHere}
        </Button>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            player.withName((name) => gameClient.send({ type: "joinRoom", code, name }));
          }}
        >
          <NameField name={player.name} onChange={player.setName} missing={player.missing} />
          <Button type="submit" className="h-12 text-base font-bold">
            {t.home.join}
          </Button>
        </form>
      )}
      <Link href="/" className={buttonVariants({ variant: "ghost", className: "h-11 font-bold" })}>
        {t.room.backHome}
      </Link>
    </main>
  );
}
