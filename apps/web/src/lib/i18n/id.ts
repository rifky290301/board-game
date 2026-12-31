import type { BotLevel, ClosedReason, ErrorCode } from "@kj/game";
import { trainErrors, trainId } from "@/games/train/i18n/id";

const botLevels: Record<BotLevel, string> = { easy: "Mudah", medium: "Sedang", hard: "Sulit" };

const errors: Record<ErrorCode, string> = {
  ...trainErrors,
  badMessage: "Permintaan tidak dikenali. Coba muat ulang halaman.",
  rateLimited: "Terlalu cepat. Tunggu sebentar lalu coba lagi.",
  serverFull: "Server sedang penuh. Coba lagi beberapa menit lagi.",
  roomNotFound: "Room tidak ditemukan. Periksa lagi kodenya.",
  roomFull: "Room ini sudah penuh.",
  gameAlreadyStarted: "Permainan di room ini sudah dimulai.",
  notHost: "Hanya pembuat room yang bisa melakukan itu.",
  notEnoughPlayers: "Butuh minimal 2 pemain.",
  turnPassed: "Waktu giliranmu sudah habis.",
};

const closed: Record<ClosedReason, string> = {
  left: "Kamu sudah keluar dari room.",
  removed: "Pembuat room mengeluarkanmu dari room ini.",
  replaced: "Permainan ini dibuka di tab lain.",
  roomNotFound: "Room ini sudah tidak ada.",
  sessionExpired: "Kursimu di room ini sudah tidak berlaku.",
};

export const id = {
  appName: "Keliling Nusantara",
  metaDescription:
    "Board game kereta di peta Jakarta, Jawa Barat, Jawa Tengah, Jawa Timur, Bali, dan Banten. Main online bersama teman lewat kode room, atau lawan bot.",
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
    yourName: "Namamu",
    namePlaceholder: "Contoh: Rani",
    nameRequired: "Isi namamu dulu.",
    withFriends: "Main bersama teman",
    withFriendsHint: "2 sampai 5 pemain, masing-masing di perangkat sendiri.",
    createRoom: "Buat room",
    or: "atau gabung",
    codeLabel: "Kode room",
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
    shareText: (code: string) => `Main Keliling Nusantara bareng yuk! Kode room: ${code}`,
    players: (n: number, max: number) => `Pemain (${n} dari ${max})`,
    you: "kamu",
    host: "Pembuat room",
    bot: (level: string) => `Bot, ${level.toLowerCase()}`,
    offline: "Terputus",
    remove: (name: string) => `Keluarkan ${name}`,
    addBot: "Tambah bot",
    turnTime: "Waktu per giliran",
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
    sound: "Suara",
    soundOn: "Nyalakan suara",
    soundOff: "Matikan suara",
  },

  /** Every game keeps its own text with its own screens. */
  train: trainId,
};

export type Dictionary = typeof id;
