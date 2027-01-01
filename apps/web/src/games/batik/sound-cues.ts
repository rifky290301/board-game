import type { GameView } from "@kj/game/batik";
import type { Cue } from "@/lib/sound";
import { isYourTurn } from "./moves";

/** What rivals do stays in the background. */
const RIVAL_VOLUME = 0.3;
/** Between two patches that are sewn. */
const STITCH_SECONDS = 0.16;

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  // A larger jump means that the connection was gone for a while: old news is not worth hearing.
  const missed = after.turn - before.turn > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const events = missed ? [] : after.log.filter((event) => event.seq > heard);

  const cues: Cue[] = [];
  let at = 0;
  for (const event of events) {
    if (event.type === "round") {
      cues.push({ sound: "paper", at, volume: 0.7 });
      at += 0.3;
      continue;
    }
    const own = event.player === after.you.index;
    if (event.type === "take") {
      cues.push({ sound: "card", volume: own ? 1 : RIVAL_VOLUME });
      if (own && event.canting) cues.push({ sound: "deal", at: 0.15, volume: 0.7 });
      if (own && event.scrapped > 0) cues.push({ sound: "back", at: 0.2 });
      at = Math.max(at, 0.35);
    } else if (own) {
      event.sewn.forEach((_, i) => cues.push({ sound: "pop", at: at + i * STITCH_SECONDS }));
      at += event.sewn.length * STITCH_SECONDS;
      if (event.lost > 0) {
        cues.push({ sound: "low", at, volume: 0.7 });
        at += 0.4;
      }
    }
  }
  if (after.results && !before.results) {
    const won = after.results.some(({ player, rank }) => player === after.you.index && rank === 1);
    cues.push({ sound: won ? "win" : "lose", at: at + 0.2 });
  }
  if (isYourTurn(after) && (!isYourTurn(before) || after.round > before.round) && !autoplay) {
    cues.push({ sound: "chime", at: Math.max(at, 0.2) });
  }
  return cues;
}
