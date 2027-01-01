# Papan Nusantara

Kumpulan board game online:

- **Keliling Nusantara** (2 sampai 5 orang): membangun jalur kereta di peta Jakarta, Jawa Barat, Jawa Tengah, Jawa Timur, Bali, atau Banten.
- **Juragan Resto** (2 sampai 6 orang): mengelola rumah makan daerah, dengan belanja, lelang, barter, dan memasak.
- **Juragan Pulau** (3 sampai 4 orang): membuka kampung di pulau baru, memanen hasil bumi, dan berdagang.
- **Batik Nusantara** (2 sampai 4 orang): mengambil potongan batik dari nampan dan menjahitnya menjadi kain.
- **Jengges** (2 sampai 4 orang, masih dibuat): permainan kartu remi dari daerah Jombang, dengan urutan, kartu kembar, dan kartu penutup.

Main bersama teman lewat kode room, atau lawan bot dengan tiga tingkat kesulitan. Tampilan tersedia dalam bahasa Indonesia dan Inggris, untuk desktop dan HP.

## Menjalankan di laptop

Butuh [Bun](https://bun.sh) 1.5 atau lebih baru.

```sh
bun install
bun run dev
```

Buka alamat yang ditampilkan Next.js (biasanya http://localhost:3000). Server game berjalan di port 3001.

| Perintah                                | Fungsi                                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `bun run test`                          | Tes aturan, peta, bot, dan server                                                                            |
| `bun run typecheck`                     | Pemeriksaan tipe semua paket                                                                                 |
| `bun run lint`                          | Lint aplikasi web                                                                                            |
| `bun run simulate 200 easy,medium,hard` | Adu bot untuk memeriksa keseimbangan. Tambahkan `tunnels` atau `stations` di akhir untuk aturan tambahan, dan `jabar`, `jateng`, `jatim`, `bali`, atau `banten` untuk peta lain. |
| `bun run simulate:restaurant 200 easy,medium,hard` | Sama, untuk game restoran. Hasilnya juga menunjukkan seberapa sering tiap restoran dan chef menang. |
| `bun run simulate:island 200 easy,medium,hard` | Sama, untuk Juragan Pulau. |
| `bun run simulate:batik 200 easy,medium,hard` | Sama, untuk Batik Nusantara. |
| `bun run simulate:jengges 200 easy,medium,hard` | Sama, untuk Jengges. |

Untuk mempercepat bot saat mencoba-coba: `BOT_DELAY_MS=100 bun run dev`.

## Susunan kode

| Folder          | Isi                                                                        |
| --------------- | -------------------------------------------------------------------------- |
| `packages/game` | Aturan, peta, penilaian, bot, dan format pesan. TypeScript murni tanpa UI. |
| `apps/server`   | Server WebSocket Bun: room, timer, dan bot pengganti.                      |
| `apps/web`      | Tampilan Next.js, Tailwind, dan shadcn/ui.                                 |

Bagian umum tidak tahu aturan game mana pun, dan tiap game punya foldernya sendiri: `train` untuk Keliling Nusantara, `restaurant` untuk Juragan Resto, `island` untuk Juragan Pulau, `batik` untuk Batik Nusantara, dan `jengges` untuk Jengges.

| Bagian   | Umum                                                             | Khusus tiap game            |
| -------- | ---------------------------------------------------------------- | --------------------------- |
| Aturan   | `packages/game/src/core`, `games.ts`, `protocol.ts`, `limits.ts` | `packages/game/src/<game>`  |
| Server   | `apps/server`                                                    | tidak ada                   |
| Tampilan | `apps/web/src/components`, `lib`, dan `hooks`                    | `apps/web/src/games/<game>` |

Kalau beberapa game dikerjakan AI agent yang berbeda pada waktu yang sama, aturannya ada di [AGENTS.md](AGENTS.md): folder kerja, file milik tiap game, dan port.

Untuk menambah game:

1. Buat aturannya di `packages/game/src/<game>`, dengan `module.ts` yang memenuhi `GameModule` dari `core/game.ts`.
2. Daftarkan di `packages/game/src/games.ts` dan di `exports` pada `packages/game/package.json`.
3. Buat tampilan dan teksnya di `apps/web/src/games/<game>`. Pemeriksaan tipe lalu menunjukkan yang masih kurang di `index.tsx`, `setup.tsx`, dan `covers.tsx` dalam folder `apps/web/src/games`, serta nama dan keterangannya di `lib/i18n`. Kartunya lalu muncul sendiri di halaman depan, dan halamannya ada di `/games/<game>`.

Tentang Juragan Resto:

- Semua orang bermain serentak. Bot membeli dan memasak, tetapi belum bisa barter dan tidak memakai kartu aksi.
- Bahan, resep, restoran, chef, dan kartunya ada di `packages/game/src/restaurant/data`. Nama bahan dan penjelasan kartu ada di `apps/web/src/games/restaurant/i18n`.
- Gambar bahan, chef, dan rumah adat dibuat lewat kode di `apps/web/src/games/restaurant/art`, tanpa berkas gambar.

Tentang kode yang ada:

- Server memeriksa setiap langkah. Browser dan bot hanya menerima data yang boleh dilihat pemain itu.
- Tiap peta punya satu berkas di `packages/game/src/train/maps`: `jakarta.ts`, `jabar.ts`, `jateng.ts`, `jatim.ts`, `bali.ts`, dan `banten.ts`. Setelah mengubahnya, jalankan `bun run test`: tes memastikan warna jalur tetap seimbang dan nilai tiket sesuai jarak terpendeknya.
- Untuk peta baru, tambahkan berkasnya ke `maps/index.ts`. Pemeriksaan tipe lalu menunjukkan yang masih kurang: gambar latar (`scenery`), gambar kartu (`card-art`), dan teksnya.
- Tunnel dan stasiun adalah aturan pilihan yang dinyalakan pembuat room, dan mati secara bawaan. Daftar jalur tunnel ada di `tunnels` pada berkas peta yang sama.
- Tiap pemain memilih mode siang atau malam untuk layarnya sendiri. Latar petanya digambar di `apps/web/src/games/train/scenery`, dan gambar kartunya di folder `card-art` di sebelahnya. Rumah dan pohon menyesuaikan sendiri kalau jalur berubah, sedangkan ikon seperti Monas letaknya tetap.
- Suara dibuat lewat kode di `apps/web/src/lib/sound/synth.ts`, tanpa berkas audio. Kapan tiap suara berbunyi diatur di `sound-cues.ts` milik tiap game.
- Teks umum ada di `apps/web/src/lib/i18n`, dan teks tiap game di folder `i18n` miliknya. Kalau satu bahasa kurang teksnya, pemeriksaan tipe akan gagal.

## Memasang di VPS

Butuh Docker, serta Cloudflare Tunnel (`cloudflared`) yang terpasang langsung di VPS. Port 80 dan 443 tidak perlu dibuka.

Image dibuat di laptop dan disimpan di Docker Hub, jadi VPS tidak butuh kode sumbernya.

1. Di laptop, jalankan `docker login` (cukup sekali), lalu:

   ```sh
   make push-all
   ```

   Untuk VPS dengan prosesor ARM, tambahkan `PLATFORM=linux/arm64`.

2. Salin `docker-compose.yaml`, `Caddyfile`, dan `.env` ke satu folder di VPS. Isi `.env` mengikuti `.env.example`.
3. Di folder itu, jalankan:

   ```sh
   docker compose pull
   docker compose up -d
   ```

4. Di pengaturan tunnel, arahkan domain itu ke `http://localhost:10000`.

Untuk memperbarui, ulangi langkah 1 dan 3. Tanpa `docker compose pull`, VPS tetap memakai versi lama. Salin ulang berkas di langkah 2 hanya kalau isinya berubah.

Cloudflare mengurus HTTPS. Caddy meneruskan `/ws` ke server game, dan sisanya ke Next.js. Port 10000 sengaja hanya dibuka di localhost, karena Caddy memercayai alamat IP pemain dari header `CF-Connecting-IP`. Kalau port itu sudah dipakai, ganti di `docker-compose.yaml` dan di pengaturan tunnel.

Yang perlu diketahui:

- Room disimpan di memori. **Restart atau deploy ulang server mengakhiri semua permainan yang sedang berjalan.**
- Karena itu, layanan `server` hanya boleh berjalan satu instance.
- Room yang ditinggalkan semua pemain dihapus setelah 30 menit.
