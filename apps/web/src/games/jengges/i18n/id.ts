import type { RuleErrorCode } from "@kj/game/jengges";

export const jenggesErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
};

export const jenggesId = {
  tagline: "Susun urutan dan kartu kembar, lalu tutup permainan dengan kartu terakhirmu.",
  unfinished: "Permainan ini masih dibuat. Untuk sekarang, kamu hanya bisa lewat.",
  pass: "Lewat",
};

export type JenggesDictionary = typeof jenggesId;
