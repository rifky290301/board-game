import { RESOURCES, type Bonus, type Card, type Goods, type Piece, type Resource, type RuleErrorCode } from "@kj/game/island";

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
  wrongHelp: "Warga tidak bisa menanggung barang itu.",
  cardNotOpen: "Kartu itu sudah tidak dijual.",
  cardOwned: "Kartu itu sudah bekerja untukmu.",
  cardsFull: "Kamu sudah menyimpan 2 kartu.",
  cardNotYours: "Kamu tidak punya kartu itu.",
  cardPlayed: "Kamu sudah memakai kartu di giliran ini.",
  boarsHome: "Babi hutannya sudah di gunung api.",
  noRainThere: "Hujan tidak bisa turun di petak itu.",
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

const cards: Record<Card, { name: string; text: string }> = {
  eastWind: { name: "Angin Timur", text: "Semua tukaranmu di pasar 2:1 sampai giliranmu berakhir." },
  teamwork: { name: "Gotong Royong", text: "Warga menanggung 2 barang untuk bangunanmu berikutnya di giliran ini." },
  boarTamer: { name: "Pawang Hutan", text: "Babi hutan pulang ke gunung api. Tidak ada yang dirampas." },
  rains: { name: "Musim Hujan", text: "Satu petak di sebelah kampungmu langsung panen, untuk semua yang tinggal di sana." },
  nightWatch: { name: "Ronda Malam", text: "Langsung berjaga. Perampasan berikutnya terhadapmu gagal." },
  barn: { name: "Lumbung", text: "Langsung berdiri. Saat keluar angka 7, barangmu aman sampai 12, seterusnya." },
};
const bonuses: Record<Bonus, { name: string; text: string }> = {
  harbour: { name: "Juragan Dermaga", text: "Untuk yang paling dulu tinggal di 2 dermaga." },
  market: { name: "Juragan Pasar", text: "Untuk yang paling dulu 2 tawarannya diterima. Dihitung paling banyak satu per giliran." },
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
  cards,
  bonuses,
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
  watched: "Dijaga ronda",

  maps: {
    title: "Bentuk pulau",
    names: {
      crescent: "Bulan Sabit",
      lagoon: "Laguna",
      turtle: "Penyu",
      butterfly: "Kupu-kupu",
      random: "Acak",
    },
    notes: {
      crescent: "Pulau yang melengkung mengelilingi teluk di selatan.",
      lagoon: "Cincin dengan laut di tengahnya. Dari mana pun, jalanmu bisa memutar lewat dua arah.",
      turtle: "Badan yang lapang di tengah, dengan kepala, ekor, dan sirip yang menjorok ke laut.",
      butterfly: "Dua sayap yang hanya bertemu di tengah, jadi jalan untuk menyeberang terbatas.",
      random: "Salah satu dari empat pulau, baru diketahui saat permainan dimulai.",
    },
  },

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
    helping: "Warga siap membantu. Pilih yang mau dibangun.",
    wind: "Angin Timur bertiup. Semua tukaranmu di pasar 2:1.",
    rains: "Pilih petak yang akan kehujanan.",
    build: (piece: string) => `Pilih tempat untuk ${piece.toLowerCase()}.`,
    boars: "Angka 7! Giring kawanan babi hutan ke petak lain.",
    waitDrop: "Angka 7! Menunggu juragan yang barangnya terlalu banyak.",
    waitAnswers: "Menunggu jawaban juragan lain.",
  },

  hall: {
    title: "Balai Desa",
    held: (name: string) => `Kartumu: ${name}`,
    hint: "Simpan paling banyak 2 kartu, dan pakai 1 per giliran.",
    wait: "Kartu dibeli dan dipakai di giliranmu, sesudah melempar dadu.",
    forSale: "Dijual",
    buy: "Beli",
    yours: "Kartumu",
    none: "Belum ada kartu.",
    play: "Pakai",
    working: "Sedang bekerja",
    owned: "Sudah kamu punya.",
    full: "Kamu sudah menyimpan 2 kartu.",
    played: "Kamu sudah memakai kartu di giliran ini.",
    boarsHome: "Babi hutannya sudah di gunung api.",
    noRain: "Tidak ada petakmu yang bisa dihujani.",
  },

  help: {
    title: "Ditanggung warga",
    paid: (name: string) => `${name}: ditanggung warga`,
    choose: (name: string) => `Minta warga menanggung ${name}`,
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
    body: (have: number, safe: number, drop: number) => `Barangmu ${have}, lebih dari ${safe}. Pilih ${drop} yang hilang.`,
    left: (n: number) => `Pilih ${n} lagi`,
    confirm: "Relakan",
  },

  log: {
    settle: (name: string) => `${name} membuka kampung.`,
    roll: (name: string, n: number, harvest: string) => `${name} melempar ${n}. ${n === 7 ? "Babi hutan datang!" : harvest ? `Panen: ${harvest}.` : "Tidak ada panen."}`,
    drop: (name: string, n: number) => `${name} kehilangan ${n} barang.`,
    boars: (name: string) => `${name} menggiring babi hutan ke petak lain.`,
    raid: (name: string, victim: string, what: string | null) => `${name} menggiring babi hutan dan merampas ${what ?? "1 barang"} dari ${victim}.`,
    guarded: (name: string, victim: string) => `${name} menggiring babi hutan, tetapi ronda ${victim} mengusir pencurinya.`,
    build: (name: string, piece: string) => `${name} membangun ${piece.toLowerCase()}.`,
    market: (name: string, give: string, take: string) => `${name} menukar ${give} dengan ${take} di pasar.`,
    deal: (name: string, partner: string, give: string, take: string) => `${name} memberi ${give} kepada ${partner} dan mendapat ${take}.`,
    noDeal: (name: string) => `Tawaran ${name} tidak jadi.`,
    buyCard: (name: string, card: string) => `${name} membeli ${card}.`,
    playCard: (name: string, card: string, harvest: string | null) => `${name} memakai ${card}.${harvest ? ` Panen: ${harvest}.` : ""}`,
    bonus: (name: string, bonus: string, from: string | null) => `${name} menjadi ${bonus}${from ? `, menggantikan ${from}` : ""}. 1 poin!`,
  },

  results: {
    youWin: "Kamu juragan pulau ini!",
    wins: (name: string) => `${name} menjadi juragan pulau ini!`,
    showIsland: "Lihat pulau",
  },

  rules: {
    intro: "Bangun kampung dan bandar di pulau baru. Yang lebih dulu punya 9 poin menjadi juragan pulau.",
    buildTitle: "Membangun",
    cardsTitle: "Kartu Balai Desa",
    cardsIntro: "Tiga kartu selalu dijual di Balai Desa. Simpan paling banyak 2, dan pakai 1 per giliran. Ronda Malam dan Lumbung langsung bekerja sendiri, jadi tidak dihitung.",
    bonusTitle: "Bonus",
    bonusIntro: "Masing-masing 1 poin. Bonus berpindah kalau ada juragan lain yang melampaui.",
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
