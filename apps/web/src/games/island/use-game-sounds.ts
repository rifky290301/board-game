import type { GameView } from "@kj/game/island";
import { useEffect, useRef } from "react";
import { useLastSeconds } from "@/hooks/use-last-seconds";
import { sounds } from "@/lib/sound";
import { isAwaited } from "./players";
import { cuesFor } from "./sound-cues";

/** Lets the player hear what happens, and that the others are waiting for them. */
export function useGameSounds(game: GameView, autoplay: boolean) {
  const last = useRef(game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay));
  }, [game, autoplay]);
  useLastSeconds(isAwaited(game, game.you.index) && !autoplay);
}
