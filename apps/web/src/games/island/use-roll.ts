import { goods, minus, type GameEvent, type GameView } from "@kj/game/island";
import { useEffect, useState } from "react";

export type RollEvent = Extract<GameEvent, { type: "roll" }>;

/** How long the dice roll before they show their result. */
export const ROLL_MS = 1100;

const lastRoll = (view: GameView) => view.log.findLast((event): event is RollEvent => event.type === "roll");

/**
 * Follows the dice. The server sends the result and the harvest at once, so as long as the
 * dice roll, `shown` is the game as it was before: nothing gives the result away.
 */
export function useRoll(view: GameView): { shown: GameView; roll: RollEvent | null; rolling: boolean } {
  const roll = lastRoll(view);
  const seq = roll?.seq ?? 0;
  // A roll from before this screen opened is old news.
  const [opened] = useState(seq);
  const [landed, setLanded] = useState(seq);
  // Once something else has happened, there is no point in waiting for the dice.
  const rolling = roll !== undefined && seq > landed && view.log.at(-1) === roll;

  useEffect(() => {
    if (!rolling) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setLanded(seq), calm ? 0 : ROLL_MS);
    return () => clearTimeout(timer);
  }, [rolling, seq]);

  return {
    shown: rolling ? beforeRoll(view, roll) : view,
    roll: roll && seq > opened ? roll : null,
    rolling,
  };
}

function beforeRoll(view: GameView, { harvest }: RollEvent): GameView {
  const { you, handSizes, log, toDrop } = view;
  const size = (player: number) => Object.values(harvest[player] ?? goods()).reduce((sum, count) => sum + count, 0);
  return {
    ...view,
    phase: "roll",
    dice: null,
    toDrop: toDrop.map(() => 0),
    log: log.slice(0, -1),
    handSizes: handSizes.map((count, player) => count - size(player)),
    you: { ...you, hand: minus(you.hand, harvest[you.index] ?? goods()) },
  };
}
