import type { GameView, LogEntry } from "@kj/game/jengges";

/** What makes cards go from one place to another. */
export type Move = Extract<LogEntry, { type: "draw" | "take" | "show" | "discard" }>;

export const DRAW_MS = 650;
export const DISCARD_MS = 650;
/** Cards of a combination come out of the hand, one shortly after the other. */
export const OPEN_MS = 550;
export const STAGGER_MS = 90;
/** Time to see that the combination is right. */
const PROOF_MS = 550;
/** From the discards to the other cards of the combination, or to the hand. */
export const JOIN_MS = 550;
const PAUSE_MS = 200;
/** To the place where the combination stays. */
const SETTLE_MS = 450;

/** When each part of a move begins, and when everything has landed. */
export interface Timing {
  /** The discards that belong to the combination go there. */
  join: number;
  /** The other discards go to the hand. */
  keep: number;
  /** The combination goes to its place. */
  settle: number;
  end: number;
}

export function timingOf(move: Move): Timing {
  if (move.type === "draw") return { join: 0, keep: 0, settle: 0, end: DRAW_MS };
  if (move.type === "discard") return { join: 0, keep: 0, settle: 0, end: DISCARD_MS };
  const proven = OPEN_MS + PROOF_MS;
  if (move.type === "show") return { join: proven, keep: proven, settle: proven, end: proven + SETTLE_MS };
  const keep = proven + JOIN_MS + PAUSE_MS;
  const rest = move.cards.some((card) => !move.combo.cards.includes(card));
  const settle = rest ? keep + JOIN_MS : keep;
  return { join: proven, keep, settle, end: settle + SETTLE_MS };
}

/** The move that leads from one state to the next, if there is one to see. */
export function moveBetween(before: GameView, after: GameView): Move | null {
  // After a round, the table makes room for the points.
  if (after.outcome || after.round !== before.round) return null;
  // A larger jump means that the connection was gone for a while.
  if (after.turn - before.turn > 1) return null;
  const seen = before.log.at(-1)?.seq ?? 0;
  const event = after.log.findLast(({ seq, type }) => seq > seen && (type === "draw" || type === "take" || type === "show" || type === "discard"));
  return (event as Move | undefined) ?? null;
}
