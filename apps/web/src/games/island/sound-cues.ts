import { total, type GameEvent, type GameView } from "@kj/game/island";
import type { Cue } from "@/lib/sound";
import { isAwaited } from "./players";

/** What rivals do stays in the background. */
const RIVAL_VOLUME = 0.35;

function cuesOf(event: GameEvent, you: number): Cue[] {
  const own = event.player === you;
  const volume = own ? 1 : RIVAL_VOLUME;
  switch (event.type) {
    case "settle":
      return [{ sound: "hammer", volume }];
    case "roll": {
      const cues: Cue[] = [0, 0.09, 0.2].map((at) => ({ sound: "clack", at, volume: Math.max(volume, 0.6) }));
      if (total(event.harvest[you]!) > 0) cues.push({ sound: "deal", at: 0.45 });
      return cues;
    }
    case "drop":
      return own ? [{ sound: "trash" }] : [];
    case "boars":
      return [
        { sound: "steps", at: 0.1, volume: Math.max(volume, 0.7) },
        ...(event.victim === you ? [{ sound: "low", at: 0.5 } as const] : []),
      ];
    case "build":
      return [
        { sound: "hammer", volume },
        ...(event.piece === "road" ? [] : [{ sound: "stamp", at: 0.45, volume } as const]),
      ];
    case "market":
      return [{ sound: "coin", volume }];
    case "deal":
      return [{ sound: "coin", volume: own || event.partner === you ? 1 : RIVAL_VOLUME }];
    case "noDeal":
      return own ? [{ sound: "back" }] : [];
  }
}

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  const you = after.you.index;
  // After a lost connection, only what matters now is worth hearing.
  const missed = after.turn - before.turn > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const cues = missed ? [] : after.log.filter(({ seq }) => seq > heard).flatMap((event) => cuesOf(event, you));
  if (after.results && !before.results) {
    cues.push({ sound: after.results[0]!.player === you ? "win" : "lose", at: 0.7 });
  }
  if (autoplay) return cues;
  if (after.deal && after.deal.id !== before.deal?.id && after.current !== you) {
    cues.push({ sound: "bid" });
  } else if (isAwaited(after, you) && !isAwaited(before, you) && !before.deal) {
    cues.push({ sound: "chime", at: cues.length > 0 ? 0.35 : 0 });
  }
  return cues;
}
