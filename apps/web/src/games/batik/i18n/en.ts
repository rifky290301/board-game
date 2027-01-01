import type { RuleErrorCode } from "@kj/game/batik";
import type { BatikDictionary } from "./id";

export const batikErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  notYourTurn: "It is not your turn yet.",
  noSuchPatch: "That motif is no longer there.",
  rackFull: "That rack is already full.",
  rackOtherMotif: "That rack already holds another motif.",
  motifOnCloth: "That motif is already sewn into this row.",
};

export const batikEn: BatikDictionary = {
  tagline: "Take batik patches from the trays and sew the most beautiful cloth.",
  unfinished: "The screen of this game is still being made. For now, the patches are chosen for you.",
  takeAny: "Take patches",
};
