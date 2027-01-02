import { isJoker, rankOf, suitOf, type Card, type RuleErrorCode, type Suit } from "@kj/game/jengges";

export const jenggesErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  notYourTurn: "Belum giliranmu.",
  roundOver: "Ronde ini sudah selesai.",
  roundNotOver: "Ronde ini belum selesai.",
  alreadyDrawn: "Kamu sudah mengambil kartu di giliran ini.",
  drawFirst: "Ambil kartu dulu.",
  tooManyDiscards: "Kartu buangan sebanyak itu tidak boleh diambil.",
  cardNotInHand: "Kartu itu tidak ada di tanganmu.",
  notACombination: "Kartu-kartu itu bukan kombinasi.",
  deepestCardFirst: "Kartu buangan terbawah yang kamu ambil harus masuk kombinasi.",
  needsTwoHandCards: "Kombinasi dari buangan harus memakai minimal 2 kartu di tanganmu.",
  runFirst: "Buka satu urutan dulu sebelum mengambil buangan untuk kartu kembar.",
  keepOneCard: "Sisakan satu kartu di tangan untuk dibuang atau menutup.",
  cannotClose: "Belum bisa nutup: kartu lainnya belum semua jadi kombinasi.",
};

const RED_JOKER = 52;
const suits: Record<Suit, string> = { spade: "sekop", heart: "hati", club: "keriting", diamond: "wajik" };
const pictures: Record<number, string> = { 1: "As", 11: "J", 12: "Q", 13: "K" };
const cardName = (card: Card) =>
  isJoker(card) ? (card === RED_JOKER ? "joker merah" : "joker hitam") : `${pictures[rankOf(card)] ?? rankOf(card)} ${suits[suitOf(card)]}`;

export const jenggesId = {
  tagline: "Susun urutan dan kartu kembar, lalu tutup ronde dengan kartu terakhirmu.",
  cardName,
  showcase: {
    title: "Nilai kartu",
    points: (points: number) => `${points} poin`,
  },

  settings: {
    hand: "Kartu awal",
    handHint: "Kartu yang dibagikan ke setiap pemain di awal ronde.",
    handLarge: "Dengan 4 pemain, tumpukan sering habis sebelum ada yang nutup.",
    handValue: (count: number) => `${count} kartu`,
    target: "Target poin",
    targetHint: (rounds: number) => `Kira-kira ${rounds} ronde untuk 4 pemain.`,
    take: "Ambil buangan",
    takeHint: "Kartu buangan teratas yang boleh diambil sekaligus. Tidak pernah lebih dari jumlah pemain.",
    takeValue: (limit: number) => `Maks. ${limit}`,
  },

  screen: {
    round: (n: number, target: number) => `Ronde ${n}, sampai ${target}`,
    drawHint: "Ambil dari tumpukan atau buangan.",
    drawOnlyHint: "Ambil satu kartu dari tumpukan.",
    discardHint: "Pilih satu kartu untuk dibuang.",
    closeHint: "Kartu yang menyala bisa untuk nutup.",
    readyHint: "Lihat hasil ronde, lalu lanjut.",
    stock: "Tumpukan",
    stockLeft: (count: number) => `${count} kartu`,
    drawStock: (count: number) => `Ambil dari tumpukan, sisa ${count} kartu`,
    pile: "Buangan",
    pileEmpty: "Belum ada buangan",
    takeCards: (count: number, card: string) => (count === 1 ? `Ambil ${card}` : `Ambil ${count} kartu sampai ${card}`),
    takeTitle: (count: number) => (count === 1 ? "Ambil 1 buangan dan buka:" : `Ambil ${count} buangan dan buka:`),
    toHand: "masuk ke tangan",
    onTable: "Kombinasi di meja",
    yourHand: "Kartu di tanganmu",
    combination: "kombinasi",
    newCard: "baru",
    show: "Buka kombinasi",
    discard: "Buang",
    close: (points: number) => `Nutup +${points}`,
    handCount: (count: number) => `${count} kartu di tangan`,
  },

  score: {
    title: "Papan skor",
    round: "Ronde",
    total: "Jumlah",
  },

  summary: {
    closed: (name: string) => `${name} nutup!`,
    closedYou: "Kamu nutup!",
    empty: "Tumpukan habis, tidak ada yang nutup.",
    combos: "Kombinasi",
    left: "Sisa",
    bonus: "Kartu penutup",
    closingCard: (card: string) => `Kartu penutup: ${card}`,
    none: "tidak ada",
    next: "Lanjut ke ronde berikutnya",
    waiting: (names: string) => `Menunggu ${names}.`,
    ready: "siap",
    shuffles: (name: string) => `${name} kebagian ngocok kartu.`,
  },

  log: {
    round: (n: number, starter: string, shuffler: string | null) =>
      shuffler ? `Ronde ${n}: ${shuffler} ngocok kartu, ${starter} mulai.` : `Ronde ${n}: ${starter} mulai.`,
    draw: (name: string) => `${name} mengambil dari tumpukan.`,
    take: (name: string, cards: string) => `${name} mengambil ${cards} dari buangan.`,
    show: (name: string, cards: string) => `${name} membuka ${cards}.`,
    discard: (name: string, card: string) => `${name} membuang ${card}.`,
    close: (name: string, card: string) => `${name} nutup dengan ${card}!`,
    empty: "Tumpukan habis.",
    points: (name: string, points: string, total: string) => `${name}: ${points}, jumlahnya ${total}.`,
  },

  results: {
    title: (name: string) => `${name} menang!`,
    titleYou: "Kamu menang!",
    titleTie: "Seri!",
    closes: (count: number) => `${count} kali nutup`,
    showTable: "Lihat ronde terakhir",
  },

  rules: {
    intro: "Remi khas Jombang. Kumpulkan poin dari kombinasi dan dari kartu penutup, sampai ada yang mencapai target.",
    dealTitle: "Awal ronde",
    deal: "Setiap pemain mendapat 7 kartu. Jumlah ini, target poin, dan batas mengambil buangan bisa diubah pembuat room.",
    combosTitle: "Kombinasi",
    run: "Urutan: minimal 3 kartu berurutan dengan lambang yang sama. As boleh di bawah 2 atau di atas K.",
    set: "Kembar: minimal 3 kartu yang sama, hanya untuk J, Q, K, dan As.",
    joker: "Joker menggantikan kartu apa saja.",
    turnTitle: "Giliranmu",
    turn: "Ambil satu kartu dari tumpukan, lalu buang satu.",
    takeTitle: "Mengambil buangan",
    take: "Kamu juga boleh mengambil beberapa buangan teratas sekaligus, sesuai batas di room. Kartu terbawah yang kamu ambil harus langsung jadi kombinasi dengan minimal 2 kartu di tanganmu, dan kombinasi itu dibuka di meja. Sisanya masuk ke tangan.",
    takeExample: "Dengan 6 dan 7 hati di tangan, 8 hati boleh diambil. Dengan 6 hati saja, 7 dan 8 hati tidak boleh.",
    takeSet: "Untuk kartu kembar, kamu harus sudah membuka satu urutan.",
    lockedTitle: "Kombinasi di meja",
    locked: "Kombinasi yang sudah dibuka menjadi satu kesatuan: tidak bisa ditambah atau dikurangi. Kalau 3, 4, 5, 6 hati sudah terbuka, 7 hati tidak bisa disambungkan lagi.",
    hiddenTitle: "Kombinasi tersembunyi",
    hidden: "Kombinasi yang seluruhnya dari tumpukan tidak harus ditunjukkan. Nilainya tetap dihitung saat ronde selesai, dan selama belum dibuka masih bisa kamu susun ulang.",
    closeTitle: "Nutup",
    close: "Setelah mengambil kartu, kalau semua kartumu sudah jadi kombinasi kecuali satu, pakai kartu itu untuk menutup ronde. Semua pemain melihat kartunya dulu, lalu kartu itu diletakkan tertutup di atas buangan. Kartu penutup bernilai 10 kali lipat.",
    closeExample: "J hati menutup ronde: 100 poin, ditambah 48 dari kombinasinya.",
    pointsTitle: "Poin",
    points: "Saat ada yang nutup, kombinasi semua orang menambah poin dan kartu sisanya mengurangi.",
    values: [
      ["2 sampai 10", "sesuai angkanya"],
      ["J, Q, K", "10"],
      ["As", "15"],
      ["Joker", "25"],
    ] as [string, string][],
    endTitle: "Ronde berikutnya",
    end: "Yang poinnya paling kecil ngocok kartu, dan pemain setelahnya mulai. Kalau tumpukan habis, ronde langsung selesai tanpa bonus. Kalau di akhir permainan poinnya sama, yang lebih sering nutup menang.",
  },
};

export type JenggesDictionary = typeof jenggesId;
