import type { GameView } from "@kj/game/jengges";
import type { Cue } from "@/lib/sound";
import { isYourTurn } from "./moves";
import { DISCARD_MS, JOIN_MS, LAST_LOOK_MS, REVEAL_MS, timingOf } from "./card-moves";

/** What rivals do stays in the background. */
const RIVAL_VOLUME = 0.35;
/** Between two knocks on the kentongan. */
const KNOCK_SECONDS = 0.17;

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  // A larger jump means that the connection was gone for a while: old news is not worth hearing.
  const missed = after.turn - before.turn > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const events = missed ? [] : after.log.filter((event) => event.seq > heard);

  const cues: Cue[] = [];
  let at = 0;
  for (const event of events) {
    const volume = "player" in event && event.player !== after.you.index ? RIVAL_VOLUME : 1;
    switch (event.type) {
      case "round":
        cues.push({ sound: "deal", at }, { sound: "deal", at: at + 0.18 }, { sound: "deal", at: at + 0.36 });
        at += 0.6;
        break;
      case "draw":
        cues.push({ sound: "card", at, volume });
        break;
      case "take": {
        // The combination is shown, then the discards land next to it, and the others in the hand.
        const { join, keep, settle } = timingOf(event);
        cues.push({ sound: "paper", at: at + 0.25, volume }, { sound: "card", at: at + (join + JOIN_MS) / 1000 - 0.15, volume });
        if (settle > keep) cues.push({ sound: "card", at: at + settle / 1000 - 0.15, volume });
        at += settle / 1000;
        break;
      }
      case "show":
        cues.push({ sound: "paper", at, volume });
        break;
      case "discard":
        // When the card lands on the pile.
        at += DISCARD_MS / 1000 - 0.15;
        cues.push({ sound: "flip", at, volume });
        at += 0.1;
        break;
      case "close": {
        // Everyone in the village may hear this, once the card is open.
        const open = at + REVEAL_MS / 1000;
        for (let i = 0; i < 5; i++) cues.push({ sound: "clack", at: open + i * KNOCK_SECONDS });
        const { end } = timingOf(event);
        cues.push({ sound: "flip", at: at + end / 1000 - 0.15 });
        at += (end + LAST_LOOK_MS) / 1000;
        break;
      }
      case "points":
        if (event.player !== after.you.index) break;
        cues.push({ sound: event.points >= 0 ? "coin" : "low", at: at + 0.15, volume: 0.8 });
        at += 0.5;
        break;
      case "empty":
        cues.push({ sound: "back", at });
        at += LAST_LOOK_MS / 1000;
        break;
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
