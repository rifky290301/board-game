import type {
  ActionCard,
  Chef,
  Cuisine,
  Ingredient,
  Perk,
  Phase,
  Place,
  RecipeKind,
  RuleErrorCode,
  Strike,
  Upgrade,
} from "@kj/game/restaurant";

/** The rules count in thousands of rupiah. */
function money(amount: number): string {
  if (amount === 0) return "Rp0";
  if (amount < 1000) return `Rp${amount} rb`;
  return `Rp${(amount / 1000).toLocaleString("id")} jt`;
}

const ingredients: Record<Ingredient, string> = {
  rice: "beras",
  noodles: "mi",
  flour: "tepung",
  cassava: "singkong",
  sago: "sagu",
  coconut: "kelapa",
  peanut: "kacang",
  tomato: "tomat",
  chilli: "cabai",
  jackfruit: "nangka",
  onion: "bawang",
  turmeric: "kunyit",
  lemongrass: "serai",
  greens: "sayur hijau",
  sprouts: "taoge",
  beef: "daging sapi",
  chicken: "ayam",
  goat: "kambing",
  fish: "ikan",
  shrimp: "udang",
  egg: "telur",
  tofu: "tahu",
  coconutMilk: "santan",
  sweetSoy: "kecap",
  magicSpice: "bumbu ajaib",
  nutmeg: "pala",
  tempeh: "tempe",
  sambal: "sambal",
  luwakCoffee: "kopi luwak",
};

/** What the ingredients of the night market can do. */
const effects: Partial<Record<Ingredient, string>> = {
  magicSpice: "Menggantikan bahan apa pun.",
  nutmeg: "+1 poin untuk menu istimewa.",
  tempeh: "Menggantikan daging atau ikan, dan mengurangi 1 sampah.",
  sambal: "+1 poin untuk menu harian.",
  luwakCoffee: "Dijual ke pemasok seharga Rp500 rb.",
};

const places: Record<Place, string> = {
  carbs: "Toko Beras",
  garden: "Kebun",
  vegetables: "Sayur & Bumbu",
  meat: "Daging & Ikan",
  prepared: "Kelontong",
  mystery: "Pasar Malam",
  supplier: "Pemasok",
};

const cuisines: Record<Cuisine, string> = {
  sumatera: "Sumatera",
  betawi: "Betawi",
  sunda: "Sunda",
  jawa: "Jawa",
  bali: "Bali & Nusa Tenggara",
  kalimantan: "Kalimantan",
  sulawesi: "Sulawesi",
  papua: "Maluku & Papua",
};

const kinds: Record<RecipeKind, string> = { basic: "Menu harian", gourmet: "Menu istimewa" };

const powers: Record<Chef, string> = {
  evict: "Sebelum belanja, usir satu chef dari pasar yang sama denganmu. Tidak berlaku di Pasar Malam.",
  surcharge: "Semua barang di tempatmu Rp100 rb lebih mahal untuk chef lain. Tidak berlaku di Pasar Malam.",
  meatForVegetables:
    "Daging atau ikan boleh menggantikan sayur dan bumbu. Masakan dengan dua daging atau lebih memberi Rp200 rb.",
  swap: "Sebelum belanja, bayar Rp100 rb untuk bertukar tempat dengan chef lain.",
  vegetablesForMeat:
    "Dua sayur atau bumbu boleh menggantikan satu daging. Setelah itu, satu chef pilihanmu membuang satu dagingnya.",
  requisition: "Sekali sehari, beli bahan yang tidak dibutuhkan chef lain seharga Rp100 rb.",
  shelfAnywhere: "Sekali sehari, beli dari gudang pasar mana pun, kecuali Pasar Malam.",
  blockCounters:
    "Hanya kamu yang bisa membeli barang di etalase tempatmu berada. Chef lain hanya kebagian gudangnya. Tidak berlaku di Pasar Malam.",
  butcher:
    "Daging pertama yang dibeli tiap hari memberi satu daging gratis dari gudang. Semua daging dan ikan boleh saling menggantikan.",
  giveGarbage: "Sebelum memilih tujuan, pindahkan satu sampahmu ke chef lain.",
  blackMarket: "Sekali sehari, beli kartu aksi dari mana pun.",
  toll: "Sebelum belanja, chef lain di pasarmu membayar parkir: Rp200 rb, atau Rp100 rb kalau pemainnya 5 atau 6.",
};

/** What the button for a power says. */
const powerActions: Partial<Record<Chef, string>> = {
  evict: "Usir",
  swap: "Tukar tempat",
  requisition: "Sita bahan",
  shelfAnywhere: "Beli dari gudang lain",
  giveGarbage: "Titip sampah",
  blackMarket: "Beli kartu aksi",
};

const upgrades: Record<Upgrade, [name: string, text: string]> = {
  basicBook: ["Buku menu harian", "Pilih menu harian berikutnya dari empat resep."],
  gourmetBook: ["Buku menu istimewa", "Pilih menu istimewa berikutnya dari empat resep."],
  cooktop: ["Kompor dua tungku", "Masak kedua menumu di hari yang sama."],
  ads: ["Iklan", "Pendapatan harian naik Rp100 rb."],
  celebrity: ["Bintang tamu", "Pendapatan harian naik Rp100 rb."],
};

const perks: Record<Perk, string> = {
  lessGarbage: "Setiap masakan menghasilkan 1 sampah lebih sedikit.",
  dumpAnywhere: "Buang sampah dari mana saja, Rp200 rb per kantong.",
  basicPoint: "+1 poin untuk setiap menu harian.",
  gourmetPoint: "+1 poin untuk setiap menu istimewa.",
  dishMoney: "Rp100 rb untuk setiap masakan.",
  keepIngredient: "Satu bahan kembali kepadamu setelah memasak.",
  cheapPrepared: "Gudang Kelontong Rp100 rb lebih murah.",
  cheapMeat: "Gudang Daging & Ikan Rp100 rb lebih murah.",
  cheapMystery: "Gudang Pasar Malam Rp100 rb lebih murah.",
};

const cards: Record<ActionCard, [name: string, text: string]> = {
  block: ["Tangkis", "Menggagalkan kartu atau jurus yang ditujukan kepadamu. Kamu ditanya saat itu terjadi."],
  steal: ["Copet Dapur", "Ambil satu bahan pilihanmu dari chef lain."],
  robbery: ["Rampok", "Ambil setengah uang chef lain."],
  review: ["Ulasan Viral", "Dimainkan saat memasak: +1 poin untuk masakan itu."],
  vegan: ["Hari Vegan", "Dimainkan saat memasak: sayur, bumbu, dan hasil kebun boleh menggantikan daging dan isi Kelontong."],
  spiceAudit: ["Razia Bumbu", "Semua chef, termasuk kamu, mendapat 2 sampah untuk tiap bumbu ajaib."],
  contamination: ["Kulkas Mati", "Chef pilihanmu mendapat 1 sampah dan membuang 1 bahan."],
  discount: ["Diskon", "Semua belanjamu hari ini setengah harga."],
  inspector: ["Petugas Kebersihan", "Dua chef membayarmu Rp100 rb untuk tiap sampah mereka. Hanya sebelum memilih tujuan."],
  fridgeRaid: ["Bongkar Gudang", "Ambil dua bahan pilihanmu dari gudang satu pasar."],
  closure: ["Tutup Sementara", "Dua restoran tidak bisa memasak hari ini, kecuali membayarmu Rp500 rb. Hanya sebelum memilih tujuan."],
  jackpot: ["Undian", "Dapat Rp800 rb kalau kamu punya dua bahan yang sama."],
  monopoly: ["Monopoli", "Semua chef menyerahkan satu jenis bahan pilihanmu."],
  critic: ["Kritikus", "Satu chef kehilangan 1 poin."],
  pickpocket: ["Tangan Panjang", "Ambil satu kartu aksi acak dari chef lain."],
  rats: ["Tikus Pasar", "Hanya kamu yang bisa membeli di satu pasar, sampai yang lain membayar total Rp500 rb."],
  roadblock: ["Jalan Ditutup", "Chef pilihanmu tidak bisa belanja hari ini. Hanya sebelum memilih tujuan."],
  spree: ["Belanja Keliling", "Hari ini kamu bisa membeli di semua pasar."],
  specialOrder: ["Pesanan Khusus", "Ambil satu bahan dari etalase mana pun, gratis."],
  taxes: ["Pajak", "Semua chef membayarmu Rp200 rb."],
  recycling: ["Daur Ulang", "Buang sampai 3 sampah dan dapat Rp100 rb untuk tiap sampah."],
};

const phases: Record<Phase, string> = {
  chefs: "Pilih chefmu",
  plan: "Pilih tujuan",
  powers: "Jurus chef",
  auction: "Lelang",
  shop: "Belanja",
  cook: "Masak",
  finished: "Selesai",
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What someone wants to do to you. */
function strike(what: Strike): string {
  switch (what.type) {
    case "steal":
      return `mengambil ${ingredients[what.ingredient]} milikmu`;
    case "monopoly":
      return `mengambil semua ${ingredients[what.ingredient]} milikmu`;
    case "requisition":
      return `membeli ${ingredients[what.ingredient]} milikmu seharga Rp100 rb`;
    case "spoil":
      return `menyuruhmu membuang ${ingredients[what.ingredient]}`;
    case "toll":
      return `menagih uang parkir ${money(what.amount)}`;
    case "robbery":
      return "mengambil setengah uangmu";
    case "contamination":
      return "merusak kulkasmu: kamu mendapat 1 sampah dan membuang 1 bahan";
    case "inspector":
      return "menagih Rp100 rb untuk tiap sampahmu";
    case "closure":
      return "menutup restoranmu hari ini";
    case "critic":
      return "mengurangi poinmu sebanyak 1";
    case "pickpocket":
      return "mengambil satu kartu aksimu";
    case "roadblock":
      return "menutup jalanmu, sehingga kamu tidak bisa belanja hari ini";
    case "taxes":
      return "menagih pajak Rp200 rb darimu";
    case "spiceAudit":
      return "merazia bumbu ajaibmu: 2 sampah untuk tiap bumbu";
    case "evict":
      return "mengusirmu dari pasar";
    case "swap":
      return "bertukar tempat denganmu";
    case "giveGarbage":
      return "menitipkan 1 sampah kepadamu";
  }
}

export const restaurantErrors: Record<RuleErrorCode, string> = {
  gameFinished: "Permainan sudah selesai.",
  wrongPhase: "Itu tidak bisa dilakukan sekarang.",
  alreadyDone: "Kamu sudah memutuskan itu.",
  chooseFirst: "Jawab dulu pilihan yang sedang menunggu.",
  invalidChoice: "Pilihan itu tidak berlaku.",
  invalidPlace: "Kamu tidak bisa ke sana.",
  notThere: "Kamu tidak sedang di tempat itu.",
  marketBlocked: "Kamu tidak bisa membeli di sini sekarang.",
  soldOut: "Barangnya sudah habis.",
  reserved: "Barang itu ditahan untuk chef lain.",
  notEnoughMoney: "Uangmu tidak cukup.",
  ownsUpgrade: "Peningkatan itu sudah dimiliki.",
  noCards: "Kartu aksi sudah habis.",
  notYourCard: "Kartu itu tidak ada padamu.",
  oneCardPerDay: "Hanya satu kartu aksi per hari.",
  invalidTarget: "Sasaran itu tidak bisa dipilih.",
  noPower: "Jurusmu tidak bisa dipakai sekarang.",
  nothingToGain: "Tidak ada gunanya sekarang.",
  notBidding: "Kamu tidak ikut lelang ini.",
  bidTooLow: "Tawaranmu harus lebih tinggi.",
  invalidOffer: "Tawaran itu tidak bisa dipenuhi.",
  tooManyOffers: "Batalkan dulu salah satu tawaranmu.",
  offerGone: "Tawaran itu sudah tidak ada.",
  restaurantClosed: "Restoranmu ditutup hari ini.",
  alreadyCooked: "Kamu sudah memasak hari ini.",
  wrongIngredients: "Bahannya tidak cocok.",
};

export const restaurantId = {
  money,
  capital,
  ingredients,
  effects,
  places,
  cuisines,
  kinds,
  powers,
  powerActions,
  upgrades,
  perks,
  cards,
  phases,
  strike,
  tagline: "Kelola rumah makan khas daerah, rebut bahan di pasar, dan masak sampai 20 poin sebelum temanmu.",
  points: (n: number) => `${n} poin`,
  garbage: (n: number) => `${n} sampah`,
  list: (names: string[]) => new Intl.ListFormat("id").format(names),
  everyone: "Semua orang",
  own: "Masakan daerahmu: +1 poin",

  bonus: {
    title: "Bonus saat mencapai poin",
    at: (points: number) => `${points} poin`,
    left: (points: number) => `${points} poin lagi`,
    received: "Didapat",
    active: "Aktif",
    money: (amount: string) => `Dapat ${amount}.`,
    relief: (amount: string) => `Buang 2 sampah, atau dapat ${amount}.`,
    upgrade: (name: string, amount: string) => `Gratis ${name}. Sudah punya? Dapat ${amount}.`,
    cards: (draw: number, keep: number) =>
      draw === keep ? `Dapat ${keep} kartu aksi.` : `Lihat ${draw} kartu aksi, simpan ${keep}.`,
    shelves: (n: number) =>
      n === 1 ? "Ambil 1 bahan dari gudang pilihanmu." : `Ambil 1 bahan dari ${n} gudang yang berbeda.`,
  },

  screen: {
    day: (n: number) => `Hari ${n}`,
    pantry: "Bahanmu",
    pantryEmpty: "Belum ada bahan.",
    recipes: "Menumu",
    cards: "Kartu aksi",
    noCards: "Belum ada kartu aksi.",
    myPlace: "Restoranmu",
    shelf: "Gudang",
    shelfCount: (n: number) => `isi ${n}`,
    shelfEmpty: "kosong",
    money: "uang",
    points: "poin",
    garbage: "sampah",
    ingredients: "bahan",
    actionCards: "kartu aksi",
    income: (amount: string) => `${amount} per hari`,
    look: (name: string) => `Lihat restoran ${name}`,
    have: (name: string) => `${name}, sudah ada`,
    lack: (name: string) => `${name}, belum ada`,
    choices: "Pilih sekarang",
    hide: "Lihat meja dulu",
    nextGarbage: (n: number) => `+${n} besok`,
  },

  status: {
    chefsHint: "Salah satu dari dua chef ini akan memimpin dapurmu.",
    planHint: "Ketuk bahan atau nama tempat.",
    planned: (place: string) => `Tujuanmu: ${place}.`,
    roadblocked: "Jalanmu ditutup. Hari ini kamu tidak bisa belanja.",
    waiting: (names: string) => `Menunggu ${names}.`,
    waitingAll: "Menunggu yang lain.",
    awayTitle: "Kamu diusir",
    away: (place: string) => `Pilih tempat selain ${place}.`,
    auctionTitle: "Kamu ikut lelang",
    auctionHint: "Tawar lebih tinggi, atau mundur.",
    auctionLead: "Tawaranmu tertinggi. Tunggu jawaban yang lain.",
    shopHint: "Beli, barter, lalu tekan Selesai.",
    shopNowhere: "Kamu tidak bisa membeli hari ini, tetapi bisa barter.",
    cookTitle: "Waktunya memasak",
    cookHint: "Masak menumu, atau simpan bahannya.",
    offer: (name: string) => `${name} menunggu jawaban tawarannya.`,
  },

  plan: {
    go: (place: string) => `Pergi ke ${place}`,
    goFor: (place: string, item: string) => `Ke ${place}, incar ${item}`,
    pick: "Pilih tempat dulu",
    goHere: (place: string) => `Pilih ${place} tanpa bahan incaran`,
    want: (item: string, place: string) => `Incar ${item} di ${place}`,
    wantHint: "Bahan incaran ditahan untukmu. Kalau ada yang mengincarnya juga, kalian lelang.",
  },

  powersPanel: {
    title: (chef: string) => `Jurus ${chef}`,
    evict: "Siapa yang kamu usir?",
    swap: "Bertukar tempat dengan siapa? Biayanya Rp100 rb.",
    giveGarbage: "Siapa yang menerima sampahmu?",
    requisition: "Bahan siapa yang kamu beli?",
    shelfAnywhere: "Beli dari gudang mana?",
    blackMarket: (amount: string) => `Beli satu kartu aksi acak seharga ${amount}?`,
    skip: "Tidak dipakai",
    used: "Jurusmu sudah dipakai hari ini.",
    use: "Pakai jurus",
  },

  auction: {
    title: (item: string, place: string) => `Lelang ${item} di ${place}`,
    noBid: (amount: string) => `Belum ada tawaran. Harga awal ${amount}.`,
    high: (name: string, amount: string) => `${name} menawar ${amount}`,
    plusGarbage: (n: number) => ` dan menerima ${n} sampah`,
    bid: (amount: string) => `Tawar ${amount}`,
    bidGarbage: (amount: string, n: number) => `Tawar ${amount} dan terima ${n} sampah`,
    tie: "Uangmu sama dengan tawaran tertinggi. Kamu bisa menang dengan ikut menerima sampah.",
    fold: "Mundur",
    lead: "Tawaranmu tertinggi.",
    watching: "Kamu hanya menonton.",
    money: (amount: string) => `Uangmu ${amount}`,
    less: "Kurangi tawaran",
    more: "Naikkan tawaran",
  },

  shop: {
    buy: (item: string, amount: string) => `Beli ${item}, ${amount}`,
    buyShelf: (place: string, amount: string) => `Beli bahan acak dari gudang ${place}, ${amount}`,
    sold: "Terjual",
    heldFor: (name: string) => `Ditahan untuk ${name}`,
    heldForYou: "Ditahan untukmu",
    blocked: (name: string) => `Etalase diborong ${name}`,
    rats: (name: string) => `Ada tikus. Hanya ${name} yang bisa membeli.`,
    ratsYou: "Tikusmu menjaga pasar ini.",
    payRats: (amount: string, paid: string) => `Usir tikus: bayar ${amount} (terkumpul ${paid} dari Rp500 rb)`,
    owned: "Sudah punya",
    short: (amount: string) => `Kurang ${amount}`,
    /** The upgrades in a few words, for their cards. The rules explain them in full. */
    brief: {
      basicBook: "Pilih 1 dari 4 resep.",
      gourmetBook: "Pilih 1 dari 4 resep.",
      cooktop: "Masak 2 menu sehari.",
      ads: "+Rp100 rb per hari.",
      celebrity: "+Rp100 rb per hari.",
    },
    supplierHint: "Alat, kartu aksi, dan buang sampah.",
    card: "Kartu aksi",
    cardText: "Satu kartu acak.",
    dump: "Buang 1 sampah",
    dumpText: (n: number) => `Sampahmu ${n}.`,
    coffee: "Jual kopi luwak",
    coffeeText: (n: number) => (n === 0 ? "Kamu tidak punya." : `Kamu punya ${n}.`),
    reopen: "Buka lagi restoranmu",
    closed: (name: string) => `${name} menutup restoranmu. Kamu tidak bisa memasak hari ini.`,
    done: "Selesai belanja",
    doneAlready: "Menunggu yang lain",
  },

  barter: {
    title: "Barter",
    hint: "Tukar bahan, uang, resep, atau sampah dengan siapa saja, di mana pun kalian berada.",
    botsOnly: "Bot belum bisa barter. Ajak teman bermain untuk saling menukar.",
    make: "Buat tawaran",
    suggestions: "Yang kamu cari ada di dapur teman:",
    suggestion: (item: string, name: string) => `Minta ${item} dari ${name}`,
    dialogTitle: "Tawaran barter",
    with: "Tawarkan ke",
    nothing: "tidak ada",
    money: "Uang",
    garbage: "Sampah",
    ingredients: "Bahan",
    recipes: "Resep",
    upgrades: "Peningkatan",
    cards: "Kartu aksi",
    recipeHint: "Resep hanya bisa ditukar dengan resep yang sejenis.",
    send: "Kirim tawaran",
    empty: "Isi salah satu sisi dulu.",
    limit: "Kamu sudah punya tiga tawaran. Batalkan salah satu dulu.",
    from: (name: string) => `Tawaran ${name}`,
    yours: (name: string) => `Tawaranmu untuk ${name}`,
    private: "Khusus untukmu",
    youGive: "Kamu beri",
    youGet: "Kamu dapat",
    accept: "Terima",
    decline: "Tolak",
    withdraw: "Batalkan",
    cannot: "Kamu belum punya semuanya",
    less: (what: string) => `Kurangi ${what.toLowerCase()}`,
    more: (what: string) => `Tambah ${what.toLowerCase()}`,
  },

  cook: {
    title: (name: string) => `Masak ${name}`,
    cook: "Masak",
    cookFor: (points: number) => `Masak, +${points} poin`,
    ready: "Bahannya lengkap.",
    missing: (names: string) => `Kurang ${names}.`,
    done: "Sudah dimasak hari ini",
    limit: "Hanya satu masakan per hari. Kompor dua tungku membuatnya dua.",
    use: "Ketuk bahan untuk memakai penggantinya.",
    instead: (item: string) => `Pengganti ${item}`,
    noInstead: "Tidak ada pengganti di dapurmu.",
    boost: (item: string) => `Tambahkan ${item}`,
    plusOne: "+1 poin",
    card: "Mainkan kartu",
    keep: "Bahan yang kembali kepadamu",
    spoil: "Siapa yang membuang dagingnya?",
    value: "Nilai masakan",
    recipe: "Resep",
    garbage: (n: number) => `Sampahmu (${n})`,
    own: "Masakan daerahmu",
    perk: "Bonus restoran",
    review: "Ulasan Viral",
    leaves: (n: number) => (n === 0 ? "Tidak menghasilkan sampah." : `Menghasilkan ${n} sampah.`),
    skip: "Tidak memasak hari ini",
    finish: "Selesai memasak",
  },

  card: {
    play: "Mainkan",
    onePerDay: "Kamu sudah memainkan satu kartu hari ini.",
    early: "Hanya bisa dimainkan sebelum memilih tujuan.",
    later: "Bisa dimainkan saat memilih tujuan atau belanja.",
    withDish: "Dimainkan dari layar memasak.",
    auto: "Muncul sendiri saat kamu diserang.",
    target: "Pilih sasaran",
    targets: (max: number): string => (max === 2 ? "Pilih satu atau dua sasaran" : "Pilih sasaran, boleh lebih dari satu"),
    ingredient: "Pilih bahan",
    market: "Pilih pasar",
    slot: "Pilih bahan di etalase",
  },

  choice: {
    block: (name: string) => `${name} menyerangmu`,
    blockBody: (name: string, what: string) => `${name} mau ${what}. Pakai kartu Tangkis?`,
    save: (name: string) => `${name} menangkis`,
    saveBody: (name: string) => `${name} menggagalkan seranganmu. Pakai kartu Tangkis supaya tetap berhasil?`,
    useBlock: "Pakai Tangkis",
    letGo: "Biarkan",
    discard: "Buang satu bahan",
    discardBody: "Kulkasmu rusak. Pilih bahan yang dibuang.",
    raid: (place: string) => `Gudang ${place}`,
    raidBody: (n: number) => `Pilih ${n} bahan.`,
    recipe: (kind: string) => `${kind} berikutnya`,
    recipeBody: "Bukumu menawarkan beberapa resep. Pilih satu.",
    relief: "Bonus restoran",
    reliefGarbage: (n: number) => `Buang ${n} sampah`,
    reliefMoney: (amount: string) => `Ambil ${amount}`,
    cards: "Bonus: kartu aksi",
    cardsBody: (n: number) => `Simpan ${n}.`,
    shelves: "Bonus: isi gudang",
    shelvesBody: (n: number) => (n === 1 ? "Pilih satu gudang." : `Pilih ${n} gudang yang berbeda.`),
    confirm: "Ambil",
  },

  intro: {
    title: "Selamat datang, Juragan!",
    body: (restaurant: string) =>
      `Pilih chef yang akan memimpin ${restaurant}. Yang pertama mencapai 20 poin menang.`,
    pick: "Pilih salah satu chef",
    choose: (chef: string) => `Pilih ${chef}`,
    everyone: "Chef semua pemain",
    none: "Belum memilih chef.",
  },

  player: {
    barter: "Ajak barter",
    pantry: "Bahan",
    recipes: "Menu",
    upgrades: "Peningkatan",
    none: "Belum ada",
    cooked: "Sudah dimasak",
    nothingCooked: "Belum memasak apa pun.",
  },

  results: {
    title: (name: string) => `${name} menang!`,
    titleYou: "Kamu menang!",
    titleTie: "Seri!",
    gourmet: "Menu istimewa",
    basic: "Menu harian",
    money: "Sisa uang",
    total: "Poin",
    showTable: "Lihat meja",
  },

  log: {
    chef: (name: string, chef: string) => `${name} memilih ${chef}`,
    day: (n: number) => `Hari ${n} dimulai`,
    power: (name: string, chef: string) => `${name} memakai jurus ${chef}`,
    card: (name: string, card: string) => `${name} memainkan ${card}`,
    steal: (name: string, target: string, item: string) => `${name} mengambil ${item} dari ${target}`,
    monopoly: (name: string, target: string, n: number, item: string) =>
      `${name} mengambil ${n} ${item} dari ${target}`,
    requisition: (name: string, target: string, item: string) => `${name} membeli ${item} dari ${target}`,
    spoil: (target: string, item: string) => `${target} harus membuang ${item}`,
    takeMoney: (name: string, target: string, amount: string) => `${name} mendapat ${amount} dari ${target}`,
    inspector: (name: string, target: string, amount: string) =>
      `${target} membayar denda sampah ${amount} ke ${name}`,
    toll: (name: string, target: string, amount: string) => `${target} membayar parkir ${amount} ke ${name}`,
    taxes: (name: string, target: string, amount: string) => `${target} membayar pajak ${amount} ke ${name}`,
    contamination: (target: string) => `Kulkas ${target} rusak: +1 sampah`,
    spiceAudit: (target: string, n: number) => `${target} mendapat ${n} sampah karena bumbu ajaib`,
    critic: (target: string) => `${target} kehilangan 1 poin`,
    pickpocket: (name: string, target: string) => `${name} mengambil satu kartu aksi dari ${target}`,
    closure: (target: string) => `Restoran ${target} ditutup hari ini`,
    roadblock: (target: string) => `${target} tidak bisa belanja hari ini`,
    evict: (name: string, target: string) => `${name} mengusir ${target}`,
    swap: (name: string, target: string) => `${name} bertukar tempat dengan ${target}`,
    giveGarbage: (name: string, target: string) => `${name} menitipkan sampah ke ${target}`,
    blocked: (name: string) => `${name} menangkisnya`,
    auction: (name: string, item: string, amount: string) => `${name} memenangkan lelang ${item}, ${amount}`,
    buy: (name: string, item: string, amount: string) => `${name} membeli ${item}, ${amount}`,
    free: (name: string, item: string) => `${name} mendapat ${item} gratis`,
    buyCard: (name: string) => `${name} membeli kartu aksi`,
    upgrade: (name: string, what: string) => `${name} membeli ${what}`,
    sellCoffee: (name: string) => `${name} menjual kopi luwak`,
    dump: (name: string, n: number) => `${name} membuang ${n} sampah`,
    payRats: (name: string, place: string, amount: string) =>
      `${name} membayar ${amount} untuk mengusir tikus dari ${place}`,
    reopen: (name: string) => `${name} membuka lagi restorannya`,
    trade: (name: string, partner: string) => `${name} dan ${partner} barter`,
    cook: (name: string, dish: string, points: number) => `${name} memasak ${dish} (+${points})`,
    level: (name: string, points: number) => `Restoran ${name} mendapat bonus ${points} poin`,
  },

  rules: {
    intro:
      "Kelola rumah makan dari berbagai daerah. Belanja bahan, barter, dan masak menumu. Yang pertama mencapai 20 poin menang.",
    dayTitle: "Yang terjadi setiap hari",
    daySteps: [
      ["1. Pilih tujuan", "Semua orang mendapat Rp300 rb, lalu diam-diam memilih satu pasar atau pemasok. Kamu boleh menunjuk satu bahan incaran."],
      ["2. Lelang", "Kalau dua chef mengincar bahan yang sama, yang menawar paling tinggi mendapatkannya."],
      ["3. Belanja dan barter", "Semua orang belanja bersamaan: siapa cepat, dia dapat. Kamu hanya bisa membeli di tempatmu, tetapi bisa barter dengan siapa saja."],
      ["4. Masak", "Kalau bahannya lengkap, masak satu menu dan dapatkan poinnya. Resep baru langsung menggantikannya."],
    ],
    shopTitle: "Etalase dan gudang",
    shop: "Di etalase kamu melihat apa yang dibeli. Dari gudang kamu mendapat bahan acak, dengan harga yang sama. Setiap malam, barang paling kanan di etalase diganti.",
    garbageTitle: "Sampah",
    garbage:
      "Makin tinggi poin sebuah masakan, makin banyak sampahnya, sampai 6 kantong. Tiap sampah mengurangi 1 poin dari semua masakan berikutnya, sampai kamu membuangnya di pemasok seharga Rp100 rb.",
    pointsTitle: "Poin tambahan",
    points:
      "Masakan dari daerah restoranmu bernilai 1 poin lebih. Pada 3, 7, dan 12 poin, restoranmu mendapat bonus.",
    mysteryTitle: "Bahan di Pasar Malam",
    supplierTitle: "Di pemasok",
    cardsTitle: "Kartu aksi",
    cards:
      "Semua orang mulai dengan satu kartu, dan bisa membeli lagi di pemasok. Kamu bisa memainkan satu kartu per hari. Kartu Tangkis tidak dihitung: kamu ditanya saat ada yang menyerangmu.",
    barterTitle: "Barter",
    barter:
      "Bahan, uang, sampah, resep, peningkatan, dan kartu aksi bisa ditukar. Tawarkan ke satu chef atau ke semua orang. Bot belum bisa barter.",
    chefsTitle: "Semua chef",
    chefs: "Di awal permainan, setiap pemain memilih satu dari dua chef. Pilihannya baru terlihat setelah semua orang memilih.",
    endTitle: "Akhir permainan",
    end: "Hari saat seseorang mencapai 20 poin diselesaikan dulu. Poin terbanyak menang. Kalau sama, menu istimewa terbanyak menentukan, lalu uang terbanyak.",
  },
};

export type RestaurantDictionary = typeof restaurantId;
