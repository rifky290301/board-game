import type { BotLevel, ClosedReason, ErrorCode, GameId } from "@kj/game";
import { batikId, batikErrors } from "@/games/batik/i18n/id";
import { islandErrors, islandId } from "@/games/island/i18n/id";
import { jenggesErrors, jenggesId } from "@/games/jengges/i18n/id";
import { restaurantErrors, restaurantId } from "@/games/restaurant/i18n/id";
import { trainErrors, trainId } from "@/games/train/i18n/id";

const botLevels: Record<BotLevel, string> = { easy: "Mudah", medium: "Sedang", hard: "Sulit" };

const errors: Record<ErrorCode, string> = {
  ...trainErrors,
  ...restaurantErrors,
  ...islandErrors,
  ...batikErrors,
  ...jenggesErrors,
  badMessage: "Permintaan tidak dikenali. Coba muat ulang halaman.",
  rateLimited: "Terlalu cepat. Tunggu sebentar lalu coba lagi.",
  serverFull: "Server sedang penuh. Coba lagi beberapa menit lagi.",
  roomNotFound: "Room tidak ditemukan. Periksa lagi kodenya.",
  roomFull: "Room ini sudah penuh.",
  gameAlreadyStarted: "Permainan di room ini sudah dimulai.",
  notHost: "Hanya pembuat room yang bisa melakukan itu.",
  notEnoughPlayers: "Pemainnya belum cukup untuk mulai.",
  turnPassed: "Terlambat, permainannya sudah berlanjut.",
};

const closed: Record<ClosedReason, string> = {
  left: "Kamu sudah keluar dari room.",
  removed: "Pembuat room mengeluarkanmu dari room ini.",
  replaced: "Permainan ini dibuka di tab lain.",
  roomNotFound: "Room ini sudah tidak ada.",
  sessionExpired: "Kursimu di room ini sudah tidak berlaku.",
};

export const id = {
  appName: "Papan Nusantara",
  metaDescription:
    "Board game online bertema Indonesia: bangun jalur kereta di Keliling Nusantara, atau kelola rumah makan di Juragan Resto. Main bersama teman lewat kode room, atau lawan bot.",
  games: {
    train: { name: "Keliling Nusantara", about: "Bangun jalur kereta, selesaikan tiketmu, dan tutup jalan temanmu.", clock: "Waktu per giliran" },
    restaurant: { name: "Juragan Resto", about: "Rebut bahan di pasar, barter dengan teman, lalu masak menu daerahmu.", clock: "Waktu per tahap" },
    island: { name: "Juragan Pulau", about: "Buka kampung, panen hasil bumi, dan berdagang di pulau baru.", clock: "Waktu per giliran" },
    batik: { name: "Batik Nusantara", about: "Ambil potongan batik dari nampan, lalu jahit kain yang paling indah.", clock: "Waktu per giliran" },
    jengges: { name: "Jengges", about: "Remi khas Jombang: susun urutan dan kartu kembar, lalu tutup duluan.", clock: "Waktu per giliran" },
  } satisfies Record<GameId, { name: string; about: string; clock: string }>,
  botLevels,
  errors,
  closed,
  language: "Bahasa",
  close: "Tutup",
  on: "Aktif",
  off: "Tidak",
  scene: {
    night: "Mode malam",
    toDay: "Ganti ke siang",
    toNight: "Ganti ke malam",
  },
  cancel: "Batal",
  loading: "Menghubungkan…",
  reconnecting: "Koneksi terputus. Menyambungkan lagi…",

  home: {
    pickGame: "Mau main apa?",
    allGames: "Semua permainan",
    playerCount: (min: number, max: number) => `${min} sampai ${max} pemain`,
    yourName: "Namamu",
    namePlaceholder: "Contoh: Rani",
    nameRequired: "Isi namamu dulu.",
    withFriends: "Main bersama teman",
    withFriendsHint: (min: number, max: number) =>
      `${min} sampai ${max} pemain, masing-masing di perangkat sendiri.`,
    createRoom: "Buat room",
    haveCode: "Punya kode room?",
    codePlaceholder: "Kode",
    codeInvalid: "Kode room terdiri dari 5 huruf atau angka.",
    join: "Gabung",
    againstBots: "Lawan bot",
    againstBotsHint: "Langsung mulai, tanpa batas waktu.",
    botCount: "Jumlah bot",
    botLevel: "Tingkat",
    play: "Mulai main",
    howToPlay: "Cara main",
    backToRoom: (code: string) => `Kembali ke room ${code}`,
  },

  lobby: {
    title: "Ruang tunggu",
    code: "Kode room",
    copyLink: "Salin link undangan",
    copied: "Link undangan disalin.",
    copyFailed: "Link tidak bisa disalin. Bagikan kode room-nya saja.",
    share: "Bagikan",
    shareText: (game: string, code: string) => `Main ${game} bareng yuk! Kode room: ${code}`,
    players: (n: number, max: number) => `Pemain (${n} dari ${max})`,
    you: "kamu",
    host: "Pembuat room",
    bot: (level: string) => `Bot, ${level.toLowerCase()}`,
    offline: "Terputus",
    remove: (name: string) => `Keluarkan ${name}`,
    addBot: "Tambah bot",
    seconds: (n: number) => (n === 0 ? "Bebas" : `${n} dtk`),
    start: "Mulai permainan",
    needPlayers: "Undang teman atau tambah bot untuk mulai.",
    waitHost: (name: string) => `Menunggu ${name} memulai permainan.`,
    leave: "Keluar",
  },

  room: {
    joinTitle: (code: string) => `Gabung ke room ${code}`,
    playHere: "Main di tab ini",
    backHome: "Ke halaman utama",
  },

  game: {
    yourTurn: "Giliranmu",
    turnOf: (name: string) => `Giliran ${name}`,
    finished: "Permainan selesai",
    secondsLeft: (n: number) => `Sisa ${n} detik`,
    autoplay: "Bot sedang bermain untukmu.",
    takeOver: "Ambil alih",
    players: "Pemain",
    points: "poin",
    standIn: "Diganti bot",
    activity: "Aktivitas",
    leave: "Keluar",
    leaveTitle: "Keluar dari permainan?",
    leaveBody: "Bot akan melanjutkan permainanmu, dan kamu tidak bisa kembali ke kursi ini.",
    leaveConfirm: "Keluar",
    menu: "Menu",
    showResults: "Lihat hasil",
    again: "Main lagi",
    waitHost: (name: string) => `Menunggu ${name} membuka ruang tunggu lagi.`,
    sound: "Suara",
    soundOn: "Nyalakan suara",
    soundOff: "Matikan suara",
  },

  /** Every game keeps its own text with its own screens. */
  train: trainId,
  restaurant: restaurantId,
  island: islandId,
  batik: batikId,
  jengges: jenggesId,
};

export type Dictionary = typeof id;
