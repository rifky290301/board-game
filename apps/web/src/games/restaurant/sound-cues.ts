import type { Action, ActionCard, GameView, LogEntry, Strike } from "@kj/game/restaurant";
import type { Cue, SoundName } from "@/lib/sound";
import { isAwaited } from "./table";

/** What rivals do stays in the background, all the more because they do it all at once. */
const RIVAL_VOLUME = 0.25;

/**
 * What you hear at the moment you do something, before the server has answered.
 * null for what ends up in the log: that is heard once it has really happened.
 */
const ACTION_SOUNDS: Record<Action["type"], SoundName | null> = {
  go: "steps",
  usePower: null,
  playCard: null,
  bid: "bid",
  fold: "back",
  buy: null,
  buyShelf: null,
  buyCard: null,
  buyUpgrade: null,
  sellCoffee: null,
  dump: null,
  payRats: null,
  reopen: null,
  offer: "whoosh",
  accept: null,
  withdraw: "back",
  cook: null,
  choose: "pop",
  done: "ready",
};

export function cueForAction(action: Action): Cue | null {
  if (action.type === "choose" && action.answer.type === "chef") return { sound: "welcome" };
  const sound = ACTION_SOUNDS[action.type];
  return sound && { sound };
}

/** Cards that sound like what they do, after the card itself has been turned over. */
const CARD_SOUNDS: Partial<Record<ActionCard, SoundName>> = {
  rats: "squeak",
  closure: "shutter",
  roadblock: "shutter",
  recycling: "trash",
  contamination: "trash",
  fridgeRaid: "box",
  specialOrder: "box",
  jackpot: "deal",
  taxes: "coin",
};

/** What it sounds like when something is done to you. The low notes say that it is bad news. */
const STRIKE_SOUNDS: Partial<Record<Strike["type"], SoundName>> = {
  toll: "coin",
  taxes: "coin",
  inspector: "coin",
  robbery: "coin",
  requisition: "coin",
  closure: "shutter",
  roadblock: "shutter",
  evict: "steps",
  swap: "steps",
  giveGarbage: "trash",
  contamination: "trash",
  spoil: "trash",
};

/** One thing that happened, as its own player hears it. */
function cuesForEvent(event: Exclude<LogEntry, { type: "day" | "chef" }>): Cue[] {
  switch (event.type) {
    case "buy":
      return event.shelf ? [{ sound: "box" }, { sound: "coin", at: 0.34 }] : [{ sound: "coin" }];
    case "buyCard":
      return [{ sound: "coin" }, { sound: "card", at: 0.16 }];
    case "upgrade":
      return [{ sound: "coin" }, { sound: "hammer", at: 0.2 }];
    case "sellCoffee":
      return [0, 0.13, 0.26].map((at) => ({ sound: "coin", at }));
    case "dump":
      return [{ sound: "trash" }];
    case "payRats":
      return [{ sound: "coin" }, { sound: "squeak", at: 0.18 }];
    case "reopen":
      return [{ sound: "coin" }, { sound: "shutter", at: 0.18 }];
    case "auction":
      return [{ sound: "gavel" }];
    case "power":
      return [{ sound: "power" }];
    case "card": {
      const sound = CARD_SOUNDS[event.card];
      return [{ sound: "flip" }, ...(sound ? [{ sound, at: 0.22 }] : [])];
    }
    case "blocked":
      return [{ sound: "shield" }];
    case "trade":
      return [{ sound: "deal" }, { sound: "coin", at: 0.1, volume: 0.6 }];
    case "cook":
      return [{ sound: "sizzle" }, { sound: "served", at: 0.75 }];
    case "level":
      return [{ sound: "ticketDone" }];
    case "hit":
      return [];
  }
}

/** What there is to hear when the game moves on from one state to the next. */
export function cuesFor(before: GameView, after: GameView, autoplay: boolean): Cue[] {
  const { index } = after.you;
  // A larger jump means that the connection was gone for a while, and then only what
  // matters now is worth hearing.
  const missed = after.day - before.day > 1;
  const heard = before.log.at(-1)?.seq ?? 0;
  const events = missed ? [] : after.log.filter(({ seq }) => seq > heard);

  const cues: Cue[] = [];
  // Lets your chef be welcomed first.
  let at = before.phase === "chefs" && after.phase !== "chefs" ? 0.8 : 0;
  for (const event of events) {
    // That a day begins or that everyone has a chef is clear from what you are asked next.
    if (event.type === "day" || event.type === "chef") continue;
    const own = event.player === index || (event.type === "trade" && event.partner === index);
    if (event.type === "hit" && event.target === index) {
      const sound = STRIKE_SOUNDS[event.strike];
      if (sound) cues.push({ sound, at: 0.15, volume: 0.8 });
      cues.push({ sound: "low", at: sound ? 0.4 : 0.15 });
    }
    // A bonus comes after the dish that earned it. Those of rivals are their own business.
    if (event.type === "level" && !own) continue;
    const delay = event.type === "level" ? at + 0.5 : 0;
    for (const cue of cuesForEvent(event)) {
      const volume = (cue.volume ?? 1) * (own ? 1 : event.type === "auction" ? 0.5 : RIVAL_VOLUME);
      cues.push({ ...cue, at: (cue.at ?? 0) + delay, volume });
    }
    if (event.type === "cook" && own) at = 0.9;
  }

  // Rivals who bid against you.
  const highest = new Map(before.auctions.map(({ market, slot, high }) => [`${market}${slot}`, high]));
  const outbid = after.auctions.some(({ market, slot, high, bidders }) => {
    const last = highest.get(`${market}${slot}`);
    return high && high.player !== index && bidders.includes(index) && high.player !== last?.player;
  });
  if (outbid) cues.push({ sound: "bid", volume: 0.6 });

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
