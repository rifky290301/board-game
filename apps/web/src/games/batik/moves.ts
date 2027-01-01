import { rackProblem, rackSize, SCRAP_COSTS, scrapCost, type GameView, type LogEntry, type Motif, type Source } from "@kj/game/batik";

/** Patches that the player has picked, but not yet put anywhere. */
export interface Pick {
  from: Source;
  motif: Motif;
  /** The pick is over when this turn is. */
  turn: number;
}

export const isYourTurn = (game: GameView) => game.phase === "playing" && game.current === game.you.index;

export function countOf(game: GameView, { from, motif }: Pick): number {
  const patches = from === "table" ? game.table : game.trays[from]!;
  return patches.filter((patch) => patch === motif).length;
}

export interface Outcome {
  /** How many patches find a place on the rack. */
  hung: number;
  /** How many become scraps. */
  scrapped: number;
  /** Points that this costs at the end of the round, with the canting if it comes along. */
  cost: number;
}

/** What happens when the picked patches go to this rack, or null when they cannot. */
export function outcomeOf(game: GameView, pick: Pick, rack: number | null): Outcome | null {
  const me = game.players[game.you.index]!;
  const count = countOf(game, pick);
  if (rack !== null && rackProblem(me, rack, pick.motif)) return null;
  const hung = rack === null ? 0 : Math.min(count, rackSize(rack) - me.racks[rack]!.count);
  const scrapped = count - hung;
  const canting = pick.from === "table" && game.canting ? 1 : 0;
  const before = me.scraps.length;
  const after = Math.min(SCRAP_COSTS.length, before + canting + scrapped);
  return { hung, scrapped, cost: scrapCost(after) - scrapCost(before) };
}

export type SewEvent = Extract<LogEntry, { type: "sew" }>;

/** What was sewn at the end of the last round, until someone takes the next patches. */
export function justSewn(game: GameView): SewEvent[] {
  const log = game.log.at(-1)?.type === "round" ? game.log.slice(0, -1) : game.log;
  const start = log.findLastIndex((event) => event.type !== "sew") + 1;
  return log.slice(start) as SewEvent[];
}
