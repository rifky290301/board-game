import type { GameView } from "@kj/game/jengges";
import { useEffect, useRef } from "react";
import { useLastSeconds } from "@/hooks/use-last-seconds";
import { sounds } from "@/lib/sound";
import { justDealt } from "./card-moves";
import { isCalm } from "./flight";
import { isWaitingForYou } from "./moves";
import { cuesFor } from "./sound-cues";

/** Lets the player hear what happens, and that the others are waiting for them. */
export function useGameSounds(game: GameView, autoplay: boolean) {
  // At the start of a game there was nothing before, and the first cards are heard as well.
  const last = useRef(justDealt(game) ? { ...game, round: game.round - 1, log: [] } : game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay, !isCalm()));
  }, [game, autoplay]);
  useLastSeconds(isWaitingForYou(game) && !autoplay);
}
