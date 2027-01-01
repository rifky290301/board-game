import { RESOURCES, type RuleErrorCode } from "@kj/game/island";
import type { IslandDictionary } from "./id";

export const islandErrors: Record<RuleErrorCode, string> = {
  gameFinished: "The game is over.",
  notYourTurn: "It is not your turn yet.",
  notNow: "You cannot do that now.",
  notEnoughGoods: "You do not have enough goods.",
  spotTaken: "Someone already lives there.",
  tooClose: "Too close to another village.",
  noRoadThere: "Your roads do not reach that place.",
  pathTaken: "There is already a road.",
  notYourVillage: "A town can only grow from a village of your own.",
  noPiecesLeft: "You have built as many of these as you can.",
  wrongDrop: "That is not the right number of goods.",
  wrongTile: "The wild boars have to move to another tile.",
  wrongVictim: "Choose someone with a village on that tile.",
  wrongDeal: "That offer is not valid.",
  dealOpen: "Finish your offer first.",
  dealGone: "That offer is already closed.",
  noDealsLeft: "You have made enough offers this turn.",
};

const resources: IslandDictionary["resources"] = {
  teak: "teak",
  brick: "brick",
  rice: "rice",
  buffalo: "buffalo",
  iron: "iron",
};

export const islandEn: IslandDictionary = {
  tagline: "Found villages on a new island, harvest what the land gives, and trade with your rivals.",
  resources,
  pieces: { road: "Road", village: "Village", town: "Town" },
  pieceNotes: {
    road: "Continues from your roads or villages, along the side of a tile.",
    village: "1 point. Built at the end of your roads, and never right next to another village.",
    town: "2 points. Replaces one of your villages, and harvests twice as much.",
  },
  list: (goods) =>
    RESOURCES.filter((resource) => goods[resource] > 0)
      .map((resource) => `${goods[resource]} ${resources[resource]}`)
      .join(", "),
  yourGoods: "Your goods",
  goodsCount: (n) => `${n} goods`,
  goodsAtRisk: (n) => `${n} goods, half of them lost when a 7 comes up`,
  more: (name) => `More ${name}`,
  less: (name) => `Less ${name}`,
  buildLabel: (piece, price) => `${piece}: ${price}`,
  roll: "Roll dice",
  rolled: (n) => `Rolled ${n}`,
  boarsCome: "Wild boars arrive!",
  noHarvest: "No harvest for you",
  endTurn: "End turn",
  chooseVictim: "Who loses something?",

  map: {
    label: "Map of the island",
    spot: "Place for a village",
    path: "Road",
    tile: "Tile",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    showAll: "Show the whole island",
  },

  hints: {
    settle: "Choose a place for your village. The longer the bar below a number, the more often it yields.",
    firstRoad: "Choose where its first road goes.",
    roll: "Roll the dice to harvest.",
    rolling: "The dice are rolling…",
    trade: "Build, trade, or end your turn.",
    build: (piece) => `Choose a place for the ${piece.toLowerCase()}.`,
    boars: "A 7! Drive the wild boars to another tile.",
    waitDrop: "A 7! Waiting for everyone who has too many goods.",
    waitAnswers: "Waiting for the others to answer.",
  },

  trade: {
    button: "Trade",
    title: "Trade",
    market: "At the market",
    marketHint: "The rates are fixed. A village at a harbour makes them better.",
    chooseTake: (count, name) => `Trade ${count} ${name} for:`,
    players: "With other players",
    give: "You give",
    take: "You ask for",
    propose: "Make this offer",
    left: (n) => (n === 0 ? "You cannot make more offers this turn." : `You can make ${n} more ${n === 1 ? "offer" : "offers"} this turn.`),
    offer: "Offer",
    yourOffer: "Your offer",
    offerOf: (name) => `Offer from ${name}`,
    youGive: "You give",
    youGet: "You get",
    thinking: "Thinking",
    agrees: "Agrees",
    declines: "Declines",
    accept: "Trade",
    withdraw: "Withdraw offer",
    agree: "Agree",
    decline: "Decline",
  },

  drop: {
    title: "Wild boars in your barn!",
    body: (have, drop) => `You have ${have} goods, more than 8. Choose ${drop} to lose.`,
    left: (n) => `Choose ${n} more`,
    confirm: "Let them go",
  },

  log: {
    settle: (name) => `${name} founded a village.`,
    roll: (name, n, harvest) => `${name} rolled ${n}. ${n === 7 ? "Wild boars arrive!" : harvest ? `Harvest: ${harvest}.` : "No harvest."}`,
    drop: (name, n) => `${name} lost ${n} goods.`,
    boars: (name) => `${name} drove the boars to another tile.`,
    raid: (name, victim, what) => `${name} drove the boars away and took ${what ?? "something"} from ${victim}.`,
    build: (name, piece) => `${name} built a ${piece.toLowerCase()}.`,
    market: (name, give, take) => `${name} traded ${give} for ${take} at the market.`,
    deal: (name, partner, give, take) => `${name} gave ${give} to ${partner} and got ${take}.`,
    noDeal: (name) => `Nothing came of ${name}'s offer.`,
  },

  results: {
    youWin: "You rule this island!",
    wins: (name) => `${name} rules this island!`,
    showIsland: "Show the island",
  },

  rules: {
    intro: "Build villages and towns on a new island. Whoever has 8 points first rules the island.",
    buildTitle: "Building",
    sections: [
      ["The start", "Everyone founds two villages, each with one road. The order goes around the table and then back. The second village brings one of everything that the tiles around it yield."],
      ["Your turn", "Roll two dice. Every tile with that number yields goods for whoever lives at its corners: 1 for a village, 2 for a town. After that you can build and trade as much as you can afford. The volcano yields nothing."],
      ["Trading", "At the market, 4 of the same goods buy 1 of another. A village at a 3:1 or 2:1 harbour makes that cheaper. You can also make offers to the other players, up to 3 per turn."],
      ["A 7", "Wild boars arrive. Everyone with more than 8 goods loses half of them. Whoever rolled then drives the herd to another tile. That tile stops yielding, and the roller takes one random item from someone who lives there."],
    ],
  },
};
