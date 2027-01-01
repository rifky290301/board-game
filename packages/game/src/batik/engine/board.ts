import { MOTIFS, type Action, type Board, type Motif, type PlayerState, type Sewn, type Source } from "../types";
import { columnOf, rackSize, SCRAP_COSTS, scrapCost, SIZE } from "./rules";
import { patchPoints } from "./scoring";

/**
 * The moves on the open board. Bots think ahead with the same functions, so these change the
 * board that they get, and know nothing about turns or the bag.
 */

export type MoveErrorCode = "noSuchPatch" | "rackFull" | "rackOtherMotif" | "motifOnCloth";

export function patchesAt({ trays, table }: Board, from: Source): readonly Motif[] {
  return (from === "table" ? table : trays[from]) ?? [];
}

/** Why this motif cannot go on this rack, or null when it can. */
export function rackProblem(player: PlayerState, rack: number, motif: Motif): MoveErrorCode | null {
  const { motif: hanging, count } = player.racks[rack]!;
  if (player.cloth[rack]![columnOf(rack, motif)]) return "motifOnCloth";
  if (hanging !== null && hanging !== motif) return "rackOtherMotif";
  return count >= rackSize(rack) ? "rackFull" : null;
}

export function moveProblem(board: Board, player: number, { from, motif, rack }: Action): MoveErrorCode | null {
  if (!patchesAt(board, from).includes(motif)) return "noSuchPatch";
  return rack === null ? null : rackProblem(board.players[player]!, rack, motif);
}

/** Every legal move. Putting patches with the scraps is always one of them, and comes last. */
export function legalMoves(board: Board, player: number): Action[] {
  const me = board.players[player]!;
  const racks = new Map(
    MOTIFS.map((motif) => {
      const open = me.racks.flatMap((_, rack) => (rackProblem(me, rack, motif) ? [] : [rack]));
      return [motif, open];
    }),
  );
  const sources: Source[] = [...board.trays.keys(), "table"];
  const takes = sources.flatMap((from) =>
    [...new Set(patchesAt(board, from))].map((motif) => ({ type: "take", from, motif }) as const),
  );
  return [
    ...takes.flatMap((take) => racks.get(take.motif)!.map((rack) => ({ ...take, rack }))),
    ...takes.map((take) => ({ ...take, rack: null })),
  ];
}

export interface Taken {
  count: number;
  scrapped: number;
  canting: boolean;
  /** Patches for which there was no room among the scraps either. */
  used: Motif[];
}

/** Makes a move that has to be legal. */
export function take(board: Board, player: number, { from, motif, rack }: Action): Taken {
  const me = board.players[player]!;
  const patches = patchesAt(board, from);
  const rest = patches.filter((patch) => patch !== motif);
  const count = patches.length - rest.length;

  const used: Motif[] = [];
  const canting = from === "table" && board.canting;
  if (canting) {
    board.canting = false;
    // Whoever has no room left still gets it, in the place of a patch.
    if (me.scraps.length === SCRAP_COSTS.length) used.push(me.scraps.pop() as Motif);
    me.scraps.push("canting");
  }
  if (from === "table") {
    board.table = rest;
  } else {
    board.trays[from] = [];
    board.table.push(...rest);
  }

  let scrapped = count;
  if (rack !== null) {
    const { count: hanging } = me.racks[rack]!;
    const added = Math.min(count, rackSize(rack) - hanging);
    me.racks[rack] = { motif, count: hanging + added };
    scrapped -= added;
  }
  const room = Math.min(scrapped, SCRAP_COSTS.length - me.scraps.length);
  me.scraps.push(...Array<Motif>(room).fill(motif));
  used.push(...Array<Motif>(scrapped - room).fill(motif));
  return { count, scrapped, canting, used };
}

export function isRoundOver({ trays, table }: Board): boolean {
  return table.length === 0 && trays.every((tray) => tray.length === 0);
}

export interface Sewing {
  sewn: Sewn[];
  /** Points that the scraps really cost: nobody drops below zero. */
  lost: number;
  used: Motif[];
}

/** Ends the round for one player: sews a patch from every full rack, from top to bottom. */
export function sew(player: PlayerState): Sewing {
  const sewn: Sewn[] = [];
  const used: Motif[] = [];
  for (let row = 0; row < SIZE; row++) {
    const { motif, count } = player.racks[row]!;
    if (motif === null || count < rackSize(row)) continue;
    const column = columnOf(row, motif);
    player.cloth[row]![column] = motif;
    const points = patchPoints(player.cloth, row, column);
    player.points += points;
    player.racks[row] = { motif: null, count: 0 };
    sewn.push({ row, column, motif, points });
    used.push(...Array<Motif>(count - 1).fill(motif));
  }
  const lost = Math.min(player.points, scrapCost(player.scraps.length));
  player.points -= lost;
  used.push(...player.scraps.filter((scrap) => scrap !== "canting"));
  player.scraps = [];
  return { sewn, lost, used };
}
