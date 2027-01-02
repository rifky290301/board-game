import type { GameView } from "@kj/game/jengges";
import { useEffect, useRef, useState } from "react";
import { dealBetween, dealTiming, justDealt, LAST_LOOK_MS, moveBetween, timingOf, type Deal, type Move } from "./card-moves";
import { isCalm } from "./flight";
import { measurePlaces, type Places } from "./places";

/** Further behind than this, the table shows at once how things are now. */
const MAX_WAITING = 3;

/** A move to show, and where the cards were before it. */
export interface Step {
  move: Move;
  from: Places;
}

/** What the table shows. `step` and `deal` are there for as long as their cards move. */
interface Shown {
  game: GameView;
  step: Step | null;
  /** The start of a round. */
  deal: Deal | null;
}

/**
 * The game as the table shows it. What happens next waits until the cards of the move before it have landed, so
 * that nobody misses what the others do.
 */
export function usePacedGame(latest: GameView): Shown {
  const [shown, setShown] = useState<Shown>(() => ({ game: latest, step: null, deal: isCalm() ? null : justDealt(latest) }));
  const arrived = useRef(latest);
  const current = useRef(latest);
  const waiting = useRef<GameView[]>([]);
  /** When the cards that move now have landed, or null before the first look at the table. */
  const landed = useRef<number | null>(null);

  useEffect(() => {
    landed.current ??= !isCalm() && justDealt(latest) ? performance.now() + dealTiming(latest).end : 0;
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
      const left = Math.max(0, landed.current! - performance.now());
      if (!next) {
        if (left > 0) timer = setTimeout(() => setShown({ game: current.current, step: null, deal: null }), left);
        return;
      }
      // Nobody has to wait for their own cards before they go on.
      const mine = moveBetween(current.current, next)?.player === next.you.index;
      const hurry = mine || document.hidden || waiting.current.length > MAX_WAITING;
      timer = setTimeout(advance, hurry ? 0 : left);
    };
    const advance = () => {
      const skip = document.hidden || waiting.current.length > MAX_WAITING || isCalm();
      const before = current.current;
      const game = skip ? waiting.current.at(-1)! : waiting.current[0]!;
      waiting.current = skip ? [] : waiting.current.slice(1);
      const move = skip ? null : moveBetween(before, game);
      const deal = skip ? null : dealBetween(before, game);
      const length = move ? timingOf(move).end + (game.outcome ? LAST_LOOK_MS : 0) : deal ? dealTiming(game).end : 0;
      current.current = game;
      landed.current = performance.now() + length;
      setShown({ game, step: move && { move, from: measurePlaces() }, deal });
      plan();
    };
    plan();
    return () => clearTimeout(timer);
  }, [latest]);

  return shown;
}
