# Keliling Nusantara

Board game kereta di peta Jakarta, Jawa Barat, dan Jawa Tengah. Main online 2 sampai 5 orang lewat kode room, atau lawan bot dengan tiga tingkat kesulitan. Tampilan tersedia dalam bahasa Indonesia dan Inggris, untuk desktop dan HP.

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

Untuk mempercepat bot saat mencoba-coba: `BOT_DELAY_MS=100 bun run dev`.

## Susunan kode

| Folder          | Isi                                                                        |
| --------------- | -------------------------------------------------------------------------- |
| `packages/game` | Aturan, peta, penilaian, bot, dan format pesan. TypeScript murni tanpa UI. |
| `apps/server`   | Server WebSocket Bun: room, timer, dan bot pengganti.                      |
| `apps/web`      | Tampilan Next.js, Tailwind, dan shadcn/ui.                                 |

Proyek ini disiapkan untuk beberapa game. Bagian umum tidak tahu aturan game mana pun, dan tiap game punya foldernya sendiri:

| Bagian   | Umum                                                             | Game kereta (`train`)      |
| -------- | ---------------------------------------------------------------- | -------------------------- |
| Aturan   | `packages/game/src/core`, `games.ts`, `protocol.ts`, `limits.ts` | `packages/game/src/train`  |
| Server   | `apps/server`                                                    | tidak ada                  |
| Tampilan | `apps/web/src/components`, `lib`, dan `hooks`                    | `apps/web/src/games/train` |

Untuk menambah game:

1. Buat aturannya di `packages/game/src/<game>`, dengan `module.ts` yang memenuhi `GameModule` dari `core/game.ts`.
2. Daftarkan di `packages/game/src/games.ts` dan di `exports` pada `packages/game/package.json`.
3. Buat tampilan dan teksnya di `apps/web/src/games/<game>`. Pemeriksaan tipe lalu menunjukkan yang masih kurang di `apps/web/src/games/index.tsx`.

Game restoran (`packages/game/src/restaurant`) baru punya aturan, bot, dan tes. Game ini belum terdaftar di `games.ts`, jadi belum bisa dimainkan. Bahan, resep, restoran, chef, dan kartunya ada di folder `data`.

Beranda (`home-screen.tsx`) masih khusus game kereta, karena belum ada game lain untuk dipilih.

Tentang kode yang ada:

- Server memeriksa setiap langkah. Browser dan bot hanya menerima data yang boleh dilihat pemain itu.
- Tiap peta punya satu berkas di `packages/game/src/train/maps`: `jakarta.ts`, `jabar.ts`, `jateng.ts`, `jatim.ts`, `bali.ts`, dan `banten.ts`. Setelah mengubahnya, jalankan `bun run test`: tes memastikan warna jalur tetap seimbang dan nilai tiket sesuai jarak terpendeknya.
- Untuk peta baru, tambahkan berkasnya ke `maps/index.ts`. Pemeriksaan tipe lalu menunjukkan yang masih kurang: gambar latar (`scenery`), gambar kartu (`card-art`), dan teksnya.
- Tunnel dan stasiun adalah aturan pilihan yang dinyalakan pembuat room, dan mati secara bawaan. Daftar jalur tunnel ada di `tunnels` pada berkas peta yang sama.
- Tiap pemain memilih mode siang atau malam untuk layarnya sendiri. Latar petanya digambar di `apps/web/src/games/train/scenery`, dan gambar kartunya di folder `card-art` di sebelahnya. Rumah dan pohon menyesuaikan sendiri kalau jalur berubah, sedangkan ikon seperti Monas letaknya tetap.
- Suara dibuat lewat kode di `apps/web/src/lib/sound/synth.ts`, tanpa berkas audio. Kapan tiap suara berbunyi diatur di `apps/web/src/games/train/sound-cues.ts`.
- Teks umum ada di `apps/web/src/lib/i18n`, dan teks game kereta di `apps/web/src/games/train/i18n`. Kalau satu bahasa kurang teksnya, pemeriksaan tipe akan gagal.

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
