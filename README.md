# Keliling Jakarta

Board game kereta di peta Jakarta. Main online 2 sampai 5 orang lewat kode room, atau lawan bot dengan tiga tingkat kesulitan. Tampilan tersedia dalam bahasa Indonesia dan Inggris, untuk desktop dan HP.

## Menjalankan di laptop

Butuh [Bun](https://bun.sh) 1.5 atau lebih baru.

```sh
bun install
bun run dev
```

Buka alamat yang ditampilkan Next.js (biasanya http://localhost:3000). Server game berjalan di port 3001.

| Perintah | Fungsi |
|---|---|
| `bun run test` | Tes aturan, peta, bot, dan server |
| `bun run typecheck` | Pemeriksaan tipe semua paket |
| `bun run lint` | Lint aplikasi web |
| `bun run simulate 200 easy,medium,hard` | Adu bot untuk memeriksa keseimbangan. Tambahkan `tunnels` atau `stations` di akhir untuk aturan tambahannya. |

Untuk mempercepat bot saat mencoba-coba: `BOT_DELAY_MS=100 bun run dev`.

## Susunan kode

| Folder | Isi |
|---|---|
| `packages/game` | Aturan, peta, penilaian, bot, dan format pesan. TypeScript murni tanpa UI. |
| `apps/server` | Server WebSocket Bun: room, timer, dan bot pengganti. |
| `apps/web` | Tampilan Next.js, Tailwind, dan shadcn/ui. |

- Server memeriksa setiap langkah. Browser dan bot hanya menerima data yang boleh dilihat pemain itu.
- Peta ada di `packages/game/src/maps/jakarta.ts`. Setelah mengubahnya, jalankan `bun run test`: tes memastikan warna jalur tetap seimbang dan nilai tiket sesuai jarak terpendeknya.
- Tunnel dan stasiun adalah aturan pilihan yang dinyalakan pembuat room, dan mati secara bawaan. Daftar jalur tunnel ada di `tunnels` pada berkas peta yang sama.
- Tiap pemain memilih tampilan petanya sendiri: Transit, Siang, atau Malam. Transit digambar di `jakarta-ground.tsx`, dan Siang serta Malam di `jakarta-scene.tsx`, keduanya di `apps/web/src/components/game`. Rumah dan pohon menyesuaikan sendiri kalau jalur berubah, sedangkan ikon seperti Monas letaknya tetap.
- Teks ada di `apps/web/src/lib/i18n`. Kalau satu bahasa kurang teksnya, pemeriksaan tipe akan gagal.

## Memasang di VPS

Butuh Docker, serta domain yang mengarah ke IP VPS. Port 80 dan 443 harus terbuka.

```sh
cp .env.example .env   # lalu isi DOMAIN
docker compose up -d --build
```

Caddy membuat sertifikat HTTPS otomatis, meneruskan `/ws` ke server game, dan sisanya ke Next.js. Kalau VPS sudah punya reverse proxy sendiri, hapus layanan `caddy`, buka port `web` dan `server` ke localhost, lalu buat aturan yang sama di sana. Proxy itu harus mengisi `X-Forwarded-For` dan mendukung WebSocket.

Yang perlu diketahui:

- Room disimpan di memori. **Restart atau deploy ulang server mengakhiri semua permainan yang sedang berjalan.**
- Karena itu, layanan `server` hanya boleh berjalan satu instance.
- Room yang ditinggalkan semua pemain dihapus setelah 30 menit.
