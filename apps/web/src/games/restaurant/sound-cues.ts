import type { GameView } from "@kj/game/restaurant";
import type { Cue } from "@/lib/sound";
import { isAwaited } from "./table";

/** What rivals do stays in the background, all the more because they do it all at once. */
const RIVAL_VOLUME = 0.25;

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  const { index } = after.you;
  // A larger jump means that the connection was gone for a while, and then only what
  // matters now is worth hearing.
  const missed = after.day - before.day > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const events = missed ? [] : after.log.filter(({ seq }) => seq > heard);

  const cues: Cue[] = [];
  let at = 0;
  for (const event of events) {
    if (event.type === "day") continue;
    const own = event.player === index;
    const volume = own ? 1 : RIVAL_VOLUME;
    switch (event.type) {
      case "buy":
      case "buyCard":
      case "upgrade":
      case "sellCoffee":
      case "dump":
      case "payRats":
      case "reopen":
        cues.push({ sound: "coin", volume });
        break;
      case "auction":
        cues.push({ sound: "stamp", volume: own ? 1 : 0.5 });
        break;
      case "card":
      case "power":
        cues.push({ sound: "flip", volume: own ? 1 : 0.6 });
        break;
      case "hit":
        if (event.target === index) cues.push({ sound: "low", at: 0.15 });
        break;
      case "blocked":
        cues.push({ sound: "stamp", volume: 0.5 });
        break;
      case "trade":
        if (own || event.partner === index) cues.push({ sound: "coin" });
        break;
      case "cook":
        cues.push({ sound: "sizzle", volume });
        if (own) at = 0.5;
        break;
      case "level":
        if (own) cues.push({ sound: "ticketDone", at: at + 0.35 });
        break;
    }
  }

  const offersBefore = new Set(before.offers.map(({ id }) => id));
  if (after.offers.some(({ id, from }) => from !== index && !offersBefore.has(id))) {
    cues.push({ sound: "paper" });
  }
  if (after.results && !before.results) {
    const won = after.results.some(({ player, rank }) => player === index && rank === 1);
    cues.push({ sound: won ? "win" : "lose", at: at + 0.6 });
  } else if (!autoplay && isAwaited(after, index)) {
    const asked = after.you.choice && after.you.choice.id !== before.you.choice?.id;
    if (asked || after.phase !== before.phase || !isAwaited(before, index)) {
      cues.push({ sound: "chime", at: at + 0.1, volume: 0.7 });
    }
  }
  return cues;
}
