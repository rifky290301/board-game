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

const patches = (count: number) => (count === 1 ? "1 patch" : `${count} patches`);

export const batikEn: BatikDictionary = {
  tagline: "Take batik patches from the trays and sew the most beautiful cloth.",
  motifs: {
    kawung: "kawung",
    parang: "parang",
    megamendung: "mega mendung",
    garing: "batang garing",
    cenderawasih: "cenderawasih",
  },
  motifNames: {
    kawung: "Kawung",
    parang: "Parang",
    megamendung: "Mega Mendung",
    garing: "Batang Garing",
    cenderawasih: "Cenderawasih",
  },
  origins: {
    kawung: "Yogyakarta",
    parang: "Surakarta",
    megamendung: "Cirebon",
    garing: "Central Kalimantan",
    cenderawasih: "Papua",
  },

  screen: {
    round: (n) => `Round ${n}`,
    pickHint: "Choose a motif from a tray or the table.",
    placeHint: (count, motif) => `Hang ${count} ${motif} on a rack.`,
    table: "Table",
    tableEmpty: "What is left of the trays is collected here.",
    cantingHint: "Canting: the first to take from the table gets this, and starts the next round",
    fromTray: (count, motif, tray) => `Take ${count} ${motif} from tray ${tray}`,
    fromTable: (count, motif) => `Take ${count} ${motif} from the table`,
    yourCloth: "Your cloth",
    cloth: (count) => `Cloth with ${count} of 25 patches`,
    rack: (number, count, motif) =>
      motif ? `Rack ${number}: ${count} of ${number} ${motif}` : `Rack ${number}: empty`,
    hang: (hung, scrapped) =>
      scrapped > 0 ? `Hang ${hung}, ${scrapped} will be scraps` : `Hang ${hung}`,
    scraps: (count) => `Scraps: ${count} of 7`,
    scrapAll: (count) => `Turn ${patches(count)} into scraps`,
    toScraps: "To the scraps",
    lastRound: "in the last round",
  },

  log: {
    round: (n, starter) => `${starter} starts round ${n}.`,
    take: (name, count, motif, tray) =>
      `${name} took ${count} ${motif} from ${tray === null ? "the table" : `tray ${tray}`}.`,
    canting: "The canting came along.",
    scrapped: (count) => (count === 1 ? "1 became a scrap." : `${count} became scraps.`),
    sew: (name, count, gained, lost) =>
      `${name} sewed ${patches(count)}: +${gained} points${lost > 0 ? `, −${lost} for scraps` : ""}.`,
  },

  results: {
    title: (name) => `${name} wins!`,
    titleYou: "You win!",
    titleTie: "It is a tie!",
    total: "Total",
    cloth: "Sewing",
    rows: "Complete rows",
    columns: "Complete columns",
    motifs: "Complete motifs",
    showCloth: "Show the cloth",
  },

  rules: {
    intro: "Sew a batik cloth of 25 patches. Whoever has the most points at the end wins.",
    takeTitle: "Taking patches",
    take: "On your turn, choose a motif on one of the trays and take all patches of it. The other motifs on that tray move to the table. You can also take all patches of one motif from the table. The round is over when the trays and the table are empty.",
    rackTitle: "Hanging them on a rack",
    rack: "Hang all of them on one rack. Your five racks have room for 1 to 5 patches. A rack only takes one motif, and never a motif that is already sewn into the same row.",
    scrapTitle: "Scraps",
    scrap: (costs) =>
      `Patches that do not fit become scraps, which cost points at the end of the round: ${costs}. You never have fewer than zero points.`,
    cantingTitle: "Canting",
    canting: "The first person to take from the table also gets the canting, the pen for hot wax. It counts as a scrap, but whoever has it starts the next round.",
    sewTitle: "Sewing",
    sew: "At the end of a round, every full rack sews one patch onto the place of its motif in the same row. That rack is then empty again. Racks that are not full stay as they are.",
    pointsTitle: "Points",
    points: "A patch that touches no others is worth 1 point. Otherwise it is worth the length of the row it is part of, plus the length of the column.",
    pointsExample: "The mega mendung was just sewn on: 3 points for the row and 2 for the column, so 5 points.",
    endTitle: "End of the game",
    end: "The game ends after the round in which someone completes a row. Then there are bonuses:",
    bonusRow: "For every complete row",
    bonusColumn: "For every complete column",
    bonusMotif: "For every motif of which all five patches are sewn on",
    tie: "If the points are equal, whoever has more complete rows wins.",
  },
};
