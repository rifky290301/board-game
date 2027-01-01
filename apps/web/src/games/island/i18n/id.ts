import type { RuleErrorCode } from "@kj/game/island";

export const islandErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
};

export const islandId = {
  tagline: "Buka kampung di pulau baru, panen hasil buminya, dan berdagang dengan juragan lain.",
  unfinished: "Permainan ini masih dibuat. Untuk sekarang, hanya gilirannya yang berputar.",
  endTurn: "Akhiri giliran",
};

export type IslandDictionary = typeof islandId;
