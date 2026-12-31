import { getMap, type GameView } from "@kj/game";
import { ownTickets } from "@/components/game/tickets";
import type { SoundName } from "./synth";

export interface Cue {
  sound: SoundName;
  /** Seconds from now. */
  at?: number;
  /** 1 is the usual loudness. */
  volume?: number;
}

/** What rivals do stays in the background. */
const RIVAL_VOLUME = 0.35;
/** The tunnel dialog turns its cards over at this pace. */
const FLIP_SECONDS = 0.22;

export const isYourTurn = (game: GameView) =>
  game.phase === "playing" && game.current === game.you.index;

const doneTickets = (game: GameView) =>
  new Set(ownTickets(game).flatMap((ticket) => (ticket.done ? [ticket.id] : [])));

/** A train that gathers speed, with one clack for every wagon. Returns when the last one has passed. */
function addTrain(cues: Cue[], start: number, wagons: number, volume: number): number {
  let at = start;
  for (let i = 0; i < wagons; i++) {
    cues.push({ sound: "clack", at, volume });
    at += Math.max(0.17, 0.27 - i * 0.03);
  }
  return at;
}

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  // Updates come one step at a time. A larger jump means that the connection was gone
  // for a while, and then only what matters now is worth hearing.
  const missed = after.turn - before.turn > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const events = missed ? [] : after.log.filter((event) => event.seq > heard);

  const cues: Cue[] = [];
  let at = 0;
  let lastRound = false;
  for (const event of events) {
    const own = "player" in event && event.player === after.you.index;
    const volume = own ? 1 : RIVAL_VOLUME;
    switch (event.type) {
      case "drawDeck":
      case "drawMarket":
        if (own) cues.push({ sound: "card" });
        break;
      case "tunnel":
        if (!own) break;
        event.revealed.forEach((_, i) => cues.push({ sound: "flip", at: i * FLIP_SECONDS }));
        at = event.revealed.length * FLIP_SECONDS;
        if (event.extra > 0) {
          cues.push({ sound: "low", at });
          at += 0.6;
        }
        break;
      case "claimRoute":
        at = addTrain(cues, at, getMap(after.mapId).route.get(event.routeId)!.length, volume);
        if (own) {
          cues.push({ sound: "horn", at });
          at += 0.65;
        }
        break;
      case "buildStation":
        cues.push({ sound: "stamp", at, volume });
        at += 0.5;
        break;
      case "finalRound":
        lastRound = true;
        cues.push({ sound: "longHorn", at });
        at += 1.7;
        break;
    }
  }

  const doneBefore = doneTickets(before);
  if ([...doneTickets(after)].some((id) => !doneBefore.has(id))) {
    cues.push({ sound: "ticketDone", at });
    at += 0.9;
  }
  if (after.you.offer && !before.you.offer) cues.push({ sound: "paper" });
  if (after.results && !before.results) {
    const won = after.results.some(({ player, rank }) => player === after.you.index && rank === 1);
    cues.push({ sound: won ? "win" : "lose", at: at + 0.2 });
  }
  if (isYourTurn(after) && !isYourTurn(before) && !autoplay) {
    // Your turn does not wait for a rival's train to pass, only for the horn of the last round.
    cues.push({ sound: "chime", at: lastRound ? at : Math.min(at, 0.25) });
  }
  return cues;
}
