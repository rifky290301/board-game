import type { RuleErrorCode } from "@kj/game/jengges";
import type { JenggesDictionary } from "./id";

export const jenggesErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  notYourTurn: "It is not your turn yet.",
};

export const jenggesEn: JenggesDictionary = {
  tagline: "Collect runs and sets, then close the game with your last card.",
  unfinished: "This game is still being made. For now, you can only pass.",
  pass: "Pass",
};
