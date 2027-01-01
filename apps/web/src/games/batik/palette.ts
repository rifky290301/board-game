import type { Motif } from "@kj/game/batik";

interface Dye {
  /** The ground of the cloth. */
  ground: string;
  /** Darker than the ground, for shadows and outlines. */
  deep: string;
  /** What the wax kept free of dye. */
  wax: string;
  /** A second tone between the two. */
  mid: string;
}

/**
 * Natural dyes, one for each motif. They also differ in brightness, so that they stay apart
 * for people who see few colours.
 */
export const DYES: Record<Motif, Dye> = {
  kawung: { ground: "#4b2a17", deep: "#2f1809", wax: "#f6e3bd", mid: "#b9793c" },
  parang: { ground: "#24508f", deep: "#15335f", wax: "#eef4fb", mid: "#7fa9dc" },
  megamendung: { ground: "#c2303a", deep: "#8a1a24", wax: "#ffe9dc", mid: "#ef8d83" },
  garing: { ground: "#5fa777", deep: "#2f6b46", wax: "#f4f8dc", mid: "#26573a" },
  cenderawasih: { ground: "#f0b93a", deep: "#a8730c", wax: "#fff6d8", mid: "#8a3b1c" },
};
