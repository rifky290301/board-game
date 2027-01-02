import type { GameView } from "@kj/game/jengges";
import type { Cue } from "@/lib/sound";
import { isYourTurn } from "./moves";
import { DEAL_MS, dealTiming, DISCARD_MS, JOIN_MS, LAST_LOOK_MS, REVEAL_MS, RIFFLES, SHUFFLE_MS, timingOf } from "./card-moves";

/** What rivals do stays in the background. */
const RIVAL_VOLUME = 0.35;
/** Between two knocks on the kentongan. */
const KNOCK_SECONDS = 0.17;
/** Cards that fall on each other in one shuffle. */
const RUSTLES = 6;
/** Many of these follow each other. */
const DEAL_VOLUME = 0.3;

/** What there is to hear when the game moves on from one state to the next. Without animations, nothing has to wait. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean, animated: boolean): Cue[] {
  const seconds = (ms: number) => (animated ? ms / 1000 : 0);
  /** Just before a card lies still. */
  const landing = (ms: number) => Math.max(0, seconds(ms) - 0.15);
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
        if (animated) {
          const { interval, settle } = dealTiming(after);
          const riffle = SHUFFLE_MS / RIFFLES / 1000;
          for (let i = 0; i < RIFFLES * RUSTLES; i++) {
            const rustle = Math.floor(i / RUSTLES) * riffle + (0.55 + (i % RUSTLES) * 0.06) * riffle;
            cues.push({ sound: "flip", at: at + rustle, volume: DEAL_VOLUME });
          }
          for (let i = 0; i < after.players.length * after.handSize; i++) {
            cues.push({ sound: "flip", at: at + landing(SHUFFLE_MS + i * interval + DEAL_MS), volume: DEAL_VOLUME });
          }
          at += seconds(settle);
        }
        cues.push({ sound: "deal", at });
        at += 0.4;
        break;
      case "draw":
        cues.push({ sound: "card", at, volume });
        break;
      case "take": {
        // The combination is shown, then the discards land next to it, and the others in the hand.
        const { join, keep, settle } = timingOf(event);
        cues.push({ sound: "paper", at: at + seconds(250), volume }, { sound: "card", at: at + landing(join + JOIN_MS), volume });
        if (settle > keep) cues.push({ sound: "card", at: at + landing(settle), volume });
        at += seconds(settle);
        break;
      }
      case "show":
        cues.push({ sound: "paper", at, volume });
        break;
      case "discard":
        // When the card lands on the pile.
        at += landing(DISCARD_MS);
        cues.push({ sound: "flip", at, volume });
        at += 0.1;
        break;
      case "close": {
        // Everyone in the village may hear this, once the card is open.
        const open = at + seconds(REVEAL_MS);
        for (let i = 0; i < 5; i++) cues.push({ sound: "clack", at: open + i * KNOCK_SECONDS });
        const { end } = timingOf(event);
        cues.push({ sound: "flip", at: at + landing(end) });
        at += Math.max(5 * KNOCK_SECONDS, seconds(end + LAST_LOOK_MS));
        break;
      }
      case "points":
        if (event.player !== after.you.index) break;
        cues.push({ sound: event.points >= 0 ? "coin" : "low", at: at + 0.15, volume: 0.8 });
        at += 0.5;
        break;
      case "empty":
        cues.push({ sound: "back", at });
        at += Math.max(0.2, seconds(LAST_LOOK_MS));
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
