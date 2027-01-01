"use client";

import type { RoomView } from "@kj/game";
import { Button } from "@/components/ui/button";
import { gameClient } from "@/lib/game-client";
import { useI18n } from "@/lib/i18n";

/** Goes back to the waiting room for another game. Only the room creator can do that. */
export function PlayAgain({ room }: { room: RoomView }) {
  const { t } = useI18n();
  if (room.hostId !== room.youId) {
    const host = room.seats.find((seat) => seat.id === room.hostId);
    return <p className="text-muted-foreground">{t.game.waitHost(host?.name ?? "")}</p>;
  }
  return (
    <Button className="h-11 px-5 font-bold" onClick={() => gameClient.send({ type: "backToLobby" })}>
      {t.game.again}
    </Button>
  );
}
