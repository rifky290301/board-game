import type { Motif, RuleErrorCode } from "@kj/game/batik";

export const batikErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
  noSuchPatch: "Motif itu sudah tidak ada di sana.",
  rackFull: "Gawangan itu sudah penuh.",
  rackOtherMotif: "Gawangan itu sudah terisi motif lain.",
  motifOnCloth: "Motif itu sudah terjahit di baris ini.",
};

/** In the middle of a sentence. */
const motifs: Record<Motif, string> = {
  kawung: "kawung",
  parang: "parang",
  megamendung: "mega mendung",
  garing: "batang garing",
  cenderawasih: "cenderawasih",
};
const motifNames: Record<Motif, string> = {
  kawung: "Kawung",
  parang: "Parang",
  megamendung: "Mega Mendung",
  garing: "Batang Garing",
  cenderawasih: "Cenderawasih",
};
const origins: Record<Motif, string> = {
  kawung: "Yogyakarta",
  parang: "Surakarta",
  megamendung: "Cirebon",
  garing: "Kalimantan Tengah",
  cenderawasih: "Papua",
};

export const batikId = {
  tagline: "Ambil potongan batik dari nampan, lalu jahit menjadi kain yang paling indah.",
  motifs,
  motifNames,
  origins,

  screen: {
    round: (n: number) => `Ronde ${n}`,
    pickHint: "Pilih satu motif dari nampan atau meja.",
    placeHint: (count: number, motif: string) => `Gantung ${count} ${motif} di gawangan.`,
    table: "Meja",
    tableEmpty: "Sisa dari nampan dikumpulkan di sini.",
    cantingHint: "Canting: yang pertama mengambil dari meja mendapat ini dan mulai duluan di ronde berikutnya",
    fromTray: (count: number, motif: string, tray: number) => `Ambil ${count} ${motif} dari nampan ${tray}`,
    fromTable: (count: number, motif: string) => `Ambil ${count} ${motif} dari meja`,
    yourCloth: "Kainmu",
    cloth: (count: number) => `Kain dengan ${count} dari 25 potongan`,
    rack: (number: number, count: number, motif: string | null) =>
      motif ? `Gawangan ${number}: ${count} dari ${number} ${motif}` : `Gawangan ${number}: kosong`,
    hang: (hung: number, scrapped: number) =>
      scrapped > 0 ? `Gantung ${hung}, ${scrapped} menjadi perca` : `Gantung ${hung}`,
    scraps: (count: number) => `Perca: ${count} dari 7`,
    scrapAll: (count: number) => `Jadikan ${count} potongan perca`,
    toScraps: "Jadikan perca",
    lastRound: "di ronde terakhir",
  },

  log: {
    round: (n: number, starter: string) => `Ronde ${n} dimulai oleh ${starter}.`,
    take: (name: string, count: number, motif: string, tray: number | null) =>
      `${name} mengambil ${count} ${motif} dari ${tray === null ? "meja" : `nampan ${tray}`}.`,
    canting: "Canting ikut terambil.",
    scrapped: (count: number) => `${count} menjadi perca.`,
    sew: (name: string, count: number, gained: number, lost: number) =>
      `${name} menjahit ${count} potongan: +${gained} poin${lost > 0 ? `, −${lost} karena perca` : ""}.`,
  },

  results: {
    title: (name: string) => `${name} menang!`,
    titleYou: "Kamu menang!",
    titleTie: "Seri!",
    total: "Total",
    cloth: "Menjahit",
    rows: "Baris lengkap",
    columns: "Kolom lengkap",
    motifs: "Motif lengkap",
    showCloth: "Lihat kain",
  },

  rules: {
    intro: "Jahit kain batik berisi 25 potongan. Poin terbanyak di akhir permainan menang.",
    takeTitle: "Mengambil potongan",
    take: "Di giliranmu, pilih satu motif di salah satu nampan dan ambil semua potongannya. Motif lain di nampan itu pindah ke meja. Kamu juga boleh mengambil semua potongan satu motif dari meja. Ronde berakhir setelah nampan dan meja kosong.",
    rackTitle: "Menggantung di gawangan",
    rack: "Gantung semua potongan itu di satu gawangan. Lima gawanganmu memuat 1 sampai 5 potongan. Satu gawangan hanya untuk satu motif, dan motif yang sudah terjahit di baris yang sama tidak boleh digantung lagi.",
    scrapTitle: "Perca",
    scrap: (costs: string) =>
      `Potongan yang tidak muat menjadi perca dan mengurangi poin di akhir ronde: ${costs}. Poinmu tidak bisa kurang dari nol.`,
    cantingTitle: "Canting",
    canting: "Orang pertama yang mengambil dari meja juga mendapat canting. Canting dihitung sebagai satu perca, tetapi pemegangnya mulai duluan di ronde berikutnya.",
    sewTitle: "Menjahit",
    sew: "Di akhir ronde, setiap gawangan yang penuh menjahitkan satu potongan ke tempat motifnya di baris yang sama. Gawangan itu lalu kosong lagi. Gawangan yang belum penuh tetap seperti semula.",
    pointsTitle: "Poin",
    points: "Potongan yang tidak bersentuhan dengan potongan lain bernilai 1 poin. Kalau tersambung, nilainya sepanjang deretan mendatar ditambah deretan menurun yang dilaluinya.",
    pointsExample: "Mega mendung baru saja dijahit: 3 poin untuk deretan mendatar dan 2 untuk deretan menurun, jadi 5 poin.",
    endTitle: "Akhir permainan",
    end: "Permainan selesai di akhir ronde ketika ada yang melengkapi satu baris mendatar. Setelah itu ada bonus:",
    bonusRow: "Setiap baris mendatar yang lengkap",
    bonusColumn: "Setiap kolom yang lengkap",
    bonusMotif: "Setiap motif yang lengkap, yaitu kelima potongannya",
    tie: "Kalau poinnya sama, yang punya baris lengkap lebih banyak menang.",
  },
};

export type BatikDictionary = typeof batikId;
