import type { GameView } from "@kj/game/jengges";
import { useEffect, useRef, useState } from "react";
import { LAST_LOOK_MS, moveBetween, timingOf, type Move } from "./card-moves";
import { measurePlaces, type Places } from "./places";

/** Further behind than this, the table shows at once how things are now. */
const MAX_WAITING = 3;

/** A move to show, and where the cards were before it. */
export interface Step {
  move: Move;
  from: Places;
}

/**
 * The game as the table shows it. What happens next waits until the cards of the move before it have landed, so
 * that nobody misses what the others do. Once a round is over, `step` is there for as long as its last card moves.
 */
export function usePacedGame(latest: GameView): { game: GameView; step: Step | null } {
  const [shown, setShown] = useState<{ game: GameView; step: Step | null }>({ game: latest, step: null });
  const arrived = useRef(latest);
  const current = useRef(latest);
  const waiting = useRef<GameView[]>([]);
  const landed = useRef(0);

  useEffect(() => {
    if (arrived.current !== latest) {
      arrived.current = latest;
      const last = waiting.current.at(-1);
      // When nothing moves in between, for example because somebody is ready, one state is enough.
      if (last && last.round === latest.round && !moveBetween(last, latest)) waiting.current.pop();
      waiting.current.push(latest);
    }
    let timer: ReturnType<typeof setTimeout>;
    const plan = () => {
      const [next] = waiting.current;
      const left = Math.max(0, landed.current - performance.now());
      if (!next) {
        // The table now makes room for the points.
        if (current.current.outcome && left > 0) timer = setTimeout(() => setShown({ game: current.current, step: null }), left);
        return;
      }
      // Nobody has to wait for their own cards before they go on.
      const mine = moveBetween(current.current, next)?.player === next.you.index;
      const hurry = mine || document.hidden || waiting.current.length > MAX_WAITING;
      timer = setTimeout(advance, hurry ? 0 : left);
    };
    const advance = () => {
      const skip = document.hidden || waiting.current.length > MAX_WAITING || matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next = skip ? waiting.current.at(-1)! : waiting.current[0]!;
      waiting.current = skip ? [] : waiting.current.slice(1);
      const move = skip ? null : moveBetween(current.current, next);
      current.current = next;
      landed.current = move ? performance.now() + timingOf(move).end + (next.outcome ? LAST_LOOK_MS : 0) : 0;
      setShown({ game: next, step: move && { move, from: measurePlaces() } });
      plan();
    };
    plan();
    return () => clearTimeout(timer);
  }, [latest]);

  return shown;
}
