import type { GameView } from "@kj/game/train";
import { useEffect, useRef } from "react";
import { useLastSeconds } from "@/hooks/use-last-seconds";
import { sounds } from "@/lib/sound";
import { cuesFor, isYourTurn } from "./sound-cues";

/** Lets the player hear what happens, and that the others are waiting for them. */
export function useGameSounds(game: GameView, autoplay: boolean) {
  const last = useRef(game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay));
  }, [game, autoplay]);

  const choosing = game.phase === "setup" && game.you.offer !== null;
  useLastSeconds((choosing || isYourTurn(game)) && !autoplay);
}
