import type { RuleErrorCode } from "@kj/game/batik";

export const batikErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
  noSuchPatch: "Motif itu sudah tidak ada di sana.",
  rackFull: "Gawangan itu sudah penuh.",
  rackOtherMotif: "Gawangan itu sudah terisi motif lain.",
  motifOnCloth: "Motif itu sudah terjahit di baris ini.",
};

export const batikId = {
  tagline: "Ambil potongan batik dari nampan, lalu jahit menjadi kain yang paling indah.",
  unfinished: "Tampilan permainan ini masih dibuat. Untuk sekarang, potongannya dipilihkan untukmu.",
  takeAny: "Ambil potongan",
};

export type BatikDictionary = typeof batikId;
