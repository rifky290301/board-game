import { isJoker, rankOf, suitOf, type Card, type RuleErrorCode, type Suit } from "@kj/game/jengges";
import type { JenggesDictionary } from "./id";

export const jenggesErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  notYourTurn: "It is not your turn yet.",
  roundOver: "This round is over.",
  roundNotOver: "This round is not over yet.",
  alreadyDrawn: "You have already drawn in this turn.",
  drawFirst: "Draw a card first.",
  tooManyDiscards: "You cannot take that many discards.",
  cardNotInHand: "That card is not in your hand.",
  notACombination: "Those cards are not a combination.",
  deepestCardFirst: "The deepest discard you take has to be in the combination.",
  needsTwoHandCards: "A combination with discards needs at least 2 cards from your hand.",
  runFirst: "Show a run before you take a discard for a set.",
  keepOneCard: "Keep one card in your hand to discard or to close with.",
  cannotClose: "You cannot close yet: not all your other cards are in a combination.",
};

const RED_JOKER = 52;
const suits: Record<Suit, string> = { spade: "spades", heart: "hearts", club: "clubs", diamond: "diamonds" };
const pictures: Record<number, string> = { 1: "ace", 11: "J", 12: "Q", 13: "K" };
const cardName = (card: Card) =>
  isJoker(card) ? (card === RED_JOKER ? "red joker" : "black joker") : `${pictures[rankOf(card)] ?? rankOf(card)} of ${suits[suitOf(card)]}`;

export const jenggesEn: JenggesDictionary = {
  tagline: "Collect runs and sets, then close the round with your last card.",
  cardName,
  showcase: {
    title: "What cards are worth",
    points: (points) => `${points} points`,
  },

  settings: {
    hand: "Starting cards",
    handHint: "How many cards everyone is dealt at the start of a round.",
    handLarge: "With 4 players, the pile often runs out before anyone closes.",
    handValue: (count) => `${count} cards`,
    target: "Target",
    targetHint: (rounds) => `About ${rounds} rounds with 4 players.`,
    take: "Taking discards",
    takeHint: "How many of the top discards can be taken at once. Never more than there are players.",
    takeValue: (limit) => `Up to ${limit}`,
  },

  screen: {
    round: (n, target) => `Round ${n}, up to ${target}`,
    drawHint: "Draw, or take from the discards.",
    drawOnlyHint: "Draw a card from the pile.",
    discardHint: "Choose a card to discard.",
    closeHint: "You can close with a glowing card.",
    readyHint: "See how the round went, then go on.",
    stock: "Pile",
    stockLeft: (count) => `${count} ${count === 1 ? "card" : "cards"}`,
    drawStock: (count) => `Draw from the pile, ${count} left`,
    pile: "Discards",
    pileEmpty: "No discards yet",
    takeCards: (count, card) => (count === 1 ? `Take the ${card}` : `Take ${count} cards down to the ${card}`),
    takeTitle: (count) => (count === 1 ? "Take 1 discard and show:" : `Take ${count} discards and show:`),
    toHand: "to your hand",
    onTable: "Combinations on the table",
    yourHand: "Your hand",
    combination: "combination",
    newCard: "new",
    show: "Show combination",
    discard: "Discard",
    close: (points) => `Close +${points}`,
    handCount: (count) => `${count} ${count === 1 ? "card" : "cards"} in hand`,
  },

  score: {
    title: "Scoreboard",
    round: "Round",
    total: "Total",
  },

  summary: {
    closed: (name) => `${name} closed!`,
    closedYou: "You closed!",
    empty: "The pile ran out, and nobody closed.",
    combos: "Combinations",
    left: "Left over",
    bonus: "Closing card",
    closingCard: (card) => `Closing card: ${card}`,
    none: "none",
    next: "On to the next round",
    waiting: (names) => `Waiting for ${names}.`,
    ready: "ready",
    shuffles: (name) => `${name} has to shuffle.`,
  },

  log: {
    round: (n, starter, shuffler) =>
      shuffler ? `Round ${n}: ${shuffler} shuffles, ${starter} starts.` : `Round ${n}: ${starter} starts.`,
    draw: (name) => `${name} draws from the pile.`,
    take: (name, cards) => `${name} takes ${cards} from the discards.`,
    show: (name, cards) => `${name} shows ${cards}.`,
    discard: (name, card) => `${name} discards ${card}.`,
    close: (name, card) => `${name} closes with ${card}!`,
    empty: "The pile has run out.",
    points: (name, points, total) => `${name}: ${points}, ${total} in total.`,
  },

  results: {
    title: (name) => `${name} wins!`,
    titleYou: "You win!",
    titleTie: "It is a tie!",
    closes: (count) => `closed ${count} ${count === 1 ? "round" : "rounds"}`,
    showTable: "See the last round",
  },

  rules: {
    intro: "A rummy from Jombang in East Java. Earn points with combinations and with your closing card, until someone reaches the target.",
    dealTitle: "The start of a round",
    deal: "Everyone is dealt 7 cards. The room creator can change this number, the target and the limit for taking discards.",
    combosTitle: "Combinations",
    run: "Run: at least 3 cards of one suit in a row. The ace goes below the 2 or above the K.",
    set: "Set: at least 3 equal cards, only for J, Q, K and ace.",
    joker: "A joker replaces any card.",
    turnTitle: "Your turn",
    turn: "Draw a card from the pile, then discard one.",
    takeTitle: "Taking discards",
    take: "You can also take several of the top discards at once, up to the limit of the room. The deepest card you take has to make a combination with at least 2 cards from your hand right away, and that combination goes on the table. The other cards go to your hand.",
    takeExample: "With the 6 and 7 of hearts in your hand, you can take the 8 of hearts. With only the 6, you cannot take the 7 and 8.",
    takeSet: "For a set, you need to have shown a run first.",
    lockedTitle: "Combinations on the table",
    locked: "Once it is shown, a combination stays as it is: no card can be added or taken away. When the 3, 4, 5 and 6 of hearts are on the table, the 7 of hearts can no longer join them.",
    hiddenTitle: "Hidden combinations",
    hidden: "A combination that comes only from the pile can stay hidden. It still counts at the end of the round, and until you show it you can still rearrange it.",
    closeTitle: "Closing",
    close: "After drawing, when all your cards but one are in combinations, use that card to close the round. Everyone gets to see it, and then it goes face down on the discards. The closing card counts ten times.",
    closeExample: "The J of hearts closes the round: 100 points, and 48 for the combinations.",
    pointsTitle: "Points",
    points: "When someone closes, everyone gains points for their combinations and loses points for the other cards.",
    values: [
      ["2 to 10", "as printed"],
      ["J, Q, K", "10"],
      ["Ace", "15"],
      ["Joker", "25"],
    ],
    endTitle: "The next round",
    end: "Whoever got the fewest points shuffles, and the player after them starts. If the pile runs out, the round ends at once, without a bonus. If the points are equal at the end of the game, whoever closed more often wins.",
  },
};
