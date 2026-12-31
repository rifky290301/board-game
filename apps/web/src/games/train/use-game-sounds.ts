import type { GameView } from "@kj/game/train";
import { useEffect, useRef } from "react";
import { useGameClient } from "@/lib/game-client";
import { sounds } from "@/lib/sound";
import { cuesFor, isYourTurn } from "./sound-cues";

const TICKS = 10;

/** Lets the player hear what happens, and that the others are waiting for them. */
export function useGameSounds(game: GameView, autoplay: boolean) {
  const { deadline } = useGameClient();
  const last = useRef(game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay));
  }, [game, autoplay]);

  const choosing = game.phase === "setup" && game.you.offer !== null;
  const awaited = (choosing || isYourTurn(game)) && !autoplay;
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
