import { GameError } from "../../core/game";

export type RuleErrorCode =
  | "gameFinished"
  | "wrongPhase"
  | "alreadyDone"
  | "chooseFirst"
  | "invalidChoice"
  | "invalidPlace"
  | "notThere"
  | "marketBlocked"
  | "soldOut"
  | "reserved"
  | "notEnoughMoney"
  | "ownsUpgrade"
  | "noCards"
  | "notYourCard"
  | "oneCardPerDay"
  | "invalidTarget"
  | "noPower"
  | "nothingToGain"
  | "notBidding"
  | "bidTooLow"
  | "invalidOffer"
  | "tooManyOffers"
  | "offerGone"
  | "restaurantClosed"
  | "alreadyCooked"
  | "wrongIngredients";

export class RuleError extends GameError<RuleErrorCode> {}
