import { RESOURCES, type Goods, type Piece, type Resource, type RuleErrorCode } from "@kj/game/island";

export const islandErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
  notNow: "Itu tidak bisa dilakukan sekarang.",
  notEnoughGoods: "Barangmu tidak cukup.",
  spotTaken: "Tempat itu sudah dihuni.",
  tooClose: "Terlalu dekat dengan kampung lain.",
  noRoadThere: "Jalanmu belum sampai ke sana.",
  pathTaken: "Di situ sudah ada jalan.",
  notYourVillage: "Bandar hanya bisa dibangun dari kampungmu sendiri.",
  noPiecesLeft: "Kamu sudah membangun sebanyak yang dibolehkan.",
  wrongDrop: "Jumlah barang yang dibuang belum pas.",
  wrongTile: "Kawanan babi hutan harus pindah ke petak lain.",
  wrongVictim: "Pilih juragan yang punya kampung di petak itu.",
  wrongDeal: "Tawaran itu tidak berlaku.",
  dealOpen: "Selesaikan dulu tawaranmu.",
  dealGone: "Tawaran itu sudah selesai.",
  noDealsLeft: "Kamu sudah cukup menawar di giliran ini.",
};

const resources: Record<Resource, string> = {
  teak: "jati",
  brick: "bata",
  rice: "padi",
  buffalo: "kerbau",
  iron: "besi",
};
const pieces: Record<Piece, string> = { road: "Jalan", village: "Kampung", town: "Bandar" };
const pieceNotes: Record<Piece, string> = {
  road: "Menyambung dari jalan atau kampungmu, di sepanjang sisi petak.",
  village: "1 poin. Dibangun di ujung jalanmu, tidak boleh bersebelahan dengan kampung lain.",
  town: "2 poin. Menggantikan kampungmu, dan panennya dua kali lipat.",
};

const list = (goods: Goods) =>
  RESOURCES.filter((resource) => goods[resource] > 0)
    .map((resource) => `${goods[resource]} ${resources[resource]}`)
    .join(", ");

export const islandId = {
  tagline: "Buka kampung di pulau baru, panen hasil buminya, dan berdagang dengan juragan lain.",
  resources,
  pieces,
  pieceNotes,
  list,
  yourGoods: "Barangmu",
  goodsCount: (n: number) => `${n} barang`,
  goodsAtRisk: (n: number) => `${n} barang, separuhnya hilang kalau keluar angka 7`,
  more: (name: string) => `Tambah ${name}`,
  less: (name: string) => `Kurangi ${name}`,
  buildLabel: (piece: string, price: string) => `${piece}: ${price}`,
  roll: "Lempar dadu",
  rolled: (n: number) => `Dadu ${n}`,
  boarsCome: "Babi hutan datang!",
  noHarvest: "Kamu tidak panen",
  endTurn: "Akhiri giliran",
  chooseVictim: "Siapa yang dirampas?",

  map: {
    label: "Peta pulau",
    spot: "Tempat kampung",
    path: "Jalan",
    tile: "Petak",
    zoomIn: "Perbesar",
    zoomOut: "Perkecil",
    showAll: "Lihat seluruh pulau",
  },

  hints: {
    settle: "Pilih tempat untuk kampungmu. Makin panjang garis di papan angka, makin sering panen.",
    firstRoad: "Pilih arah jalan pertamanya.",
    roll: "Lempar dadu untuk panen.",
    rolling: "Dadu sedang berguling…",
    trade: "Bangun, berdagang, atau akhiri giliran.",
    build: (piece: string) => `Pilih tempat untuk ${piece.toLowerCase()}.`,
    boars: "Angka 7! Giring kawanan babi hutan ke petak lain.",
    waitDrop: "Angka 7! Menunggu juragan yang barangnya terlalu banyak.",
    waitAnswers: "Menunggu jawaban juragan lain.",
  },

  trade: {
    button: "Dagang",
    title: "Berdagang",
    market: "Di pasar",
    marketHint: "Harganya tetap. Kampung di dermaga membuatnya lebih murah.",
    chooseTake: (count: number, name: string) => `Tukar ${count} ${name} dengan:`,
    players: "Dengan juragan lain",
    give: "Kamu beri",
    take: "Kamu minta",
    propose: "Tawarkan",
    left: (n: number) => (n === 0 ? "Jatah menawarmu di giliran ini habis." : `Bisa menawar ${n} kali lagi di giliran ini.`),
    offer: "Tawaran",
    yourOffer: "Tawaranmu",
    offerOf: (name: string) => `Tawaran ${name}`,
    youGive: "Kamu beri",
    youGet: "Kamu dapat",
    thinking: "Menimbang",
    agrees: "Setuju",
    declines: "Menolak",
    accept: "Tukar",
    withdraw: "Batalkan tawaran",
    agree: "Setuju",
    decline: "Tolak",
  },

  drop: {
    title: "Babi hutan masuk lumbung!",
    body: (have: number, drop: number) => `Barangmu ${have}, lebih dari 8. Pilih ${drop} yang hilang.`,
    left: (n: number) => `Pilih ${n} lagi`,
    confirm: "Relakan",
  },

  log: {
    settle: (name: string) => `${name} membuka kampung.`,
    roll: (name: string, n: number, harvest: string) => `${name} melempar ${n}. ${n === 7 ? "Babi hutan datang!" : harvest ? `Panen: ${harvest}.` : "Tidak ada panen."}`,
    drop: (name: string, n: number) => `${name} kehilangan ${n} barang.`,
    boars: (name: string) => `${name} menggiring babi hutan ke petak lain.`,
    raid: (name: string, victim: string, what: string | null) => `${name} menggiring babi hutan dan merampas ${what ?? "1 barang"} dari ${victim}.`,
    build: (name: string, piece: string) => `${name} membangun ${piece.toLowerCase()}.`,
    market: (name: string, give: string, take: string) => `${name} menukar ${give} dengan ${take} di pasar.`,
    deal: (name: string, partner: string, give: string, take: string) => `${name} memberi ${give} kepada ${partner} dan mendapat ${take}.`,
    noDeal: (name: string) => `Tawaran ${name} tidak jadi.`,
  },

  results: {
    youWin: "Kamu juragan pulau ini!",
    wins: (name: string) => `${name} menjadi juragan pulau ini!`,
    showIsland: "Lihat pulau",
  },

  rules: {
    intro: "Bangun kampung dan bandar di pulau baru. Yang lebih dulu punya 8 poin menjadi juragan pulau.",
    buildTitle: "Membangun",
    /** The prices come after the first two. */
    sections: [
      ["Awal permainan", "Tiap juragan membuka dua kampung, masing-masing dengan satu jalan. Urutannya keliling meja lalu berbalik. Kampung kedua langsung memberi satu barang dari tiap petak di sekitarnya."],
      ["Giliranmu", "Lempar dua dadu. Semua petak dengan angka itu memberi hasil kepada siapa pun yang tinggal di sudutnya: 1 untuk kampung, 2 untuk bandar. Sesudah itu kamu boleh membangun dan berdagang sebanyak yang kamu mampu. Gunung api tidak memberi hasil."],
      ["Berdagang", "Di pasar, 4 barang sejenis ditukar dengan 1 barang lain. Kampung di dermaga 3:1 atau 2:1 membuatnya lebih murah. Kamu juga boleh menawar kepada juragan lain, paling banyak 3 kali per giliran."],
      ["Angka 7", "Babi hutan datang. Siapa pun yang punya lebih dari 8 barang kehilangan separuhnya. Pelempar lalu menggiring kawanan itu ke petak lain. Petak itu berhenti memberi hasil, dan pelempar merampas satu barang acak dari juragan yang tinggal di sana."],
    ] as [title: string, text: string][],
  },
};

export type IslandDictionary = typeof islandId;
