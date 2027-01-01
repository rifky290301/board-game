import type { Action, GameView } from "@kj/game/restaurant";
import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { useLastSeconds } from "@/hooks/use-last-seconds";
import { gameClient } from "@/lib/game-client";
import { sounds } from "@/lib/sound";
import { cueForAction, cuesFor } from "./sound-cues";
import { isAwaited } from "./table";

/**
 * Lets the player hear what they do, what happens, and that the others are waiting for them.
 * Returns what the screen has to call for every click, which also hears those in its dialogs.
 */
export function useGameSounds(game: GameView, autoplay: boolean) {
  const last = useRef(game);
  useEffect(() => {
    const before = last.current;
    last.current = game;
    if (before !== game) sounds.play(cuesFor(before, game, autoplay));
  }, [game, autoplay]);
  useLastSeconds(isAwaited(game, game.you.index) && !autoplay);

  /** Whether the click that is going on has done something in the game. */
  const acted = useRef(false);
  useEffect(
    () =>
      gameClient.onAct((action) => {
        acted.current = true;
        const cue = cueForAction(action as Action);
        if (cue) sounds.play([cue]);
      }),
    [],
  );
  useEffect(() => gameClient.onError(() => sounds.play([{ sound: "refused" }])), []);

  return useCallback((event: MouseEvent) => {
    // Every other button only changes what is on the screen, which needs no more than a tap.
    const button = event.target instanceof Element && event.target.closest("button");
    if (button && !acted.current) sounds.play([{ sound: "tap" }]);
    acted.current = false;
  }, []);
}
