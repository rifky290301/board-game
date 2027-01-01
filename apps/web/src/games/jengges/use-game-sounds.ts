import type { GameView } from "@kj/game/jengges";
import { useEffect, useRef } from "react";
import { useLastSeconds } from "@/hooks/use-last-seconds";
import { sounds } from "@/lib/sound";
import { isWaitingForYou } from "./moves";
import { cuesFor } from "./sound-cues";

/** Lets the player hear what happens, and that the others are waiting for them. */
export function useGameSounds(game: GameView, autoplay: boolean) {
  const last = useRef(game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay));
  }, [game, autoplay]);
  useLastSeconds(isWaitingForYou(game) && !autoplay);
}
