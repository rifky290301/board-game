import { useEffect, useRef } from "react";
import { useGameClient } from "@/lib/game-client";
import { sounds } from "@/lib/sound";

const TICKS = 10;

/** Ticks during the last seconds, for a player that the others are waiting for. */
export function useLastSeconds(awaited: boolean) {
  const { deadline } = useGameClient();
  const tickedAt = useRef(0);
  useEffect(() => {
    if (!awaited || deadline === null) return;
    const left = deadline - Date.now();
    const timers = Array.from({ length: TICKS }, (_, i) => left - (i + 1) * 1000)
      .filter((delay) => delay >= 0)
      .map((delay) =>
        setTimeout(() => {
          // Every update from the server sets the deadline again, a few milliseconds off.
          if (performance.now() - tickedAt.current < 500) return;
          tickedAt.current = performance.now();
          sounds.play([{ sound: "tick" }]);
        }, delay),
      );
    return () => timers.forEach(clearTimeout);
  }, [awaited, deadline]);
}
