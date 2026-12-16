# Jejak Undangan

Platform undangan pernikahan digital yang bisa disusun sendiri, gratis dan open source.

Setiap undangan dibangun dari blok: sampul amplop, hitung mundur, mempelai, acara, galeri, kisah cinta, hadiah, RSVP, ucapan, dan lainnya. Blok bisa ditambah, dibuang, digeser, dan masing-masing punya pengaturan latar, jarak, dan animasi sendiri. Tiga template awal (Cat air, Rustic, Modern) sudah membawa animasi pembuka dan transisi.

Dibuat oleh [Jejak Zaidan](https://jejakzaidan.vercel.app). Setiap undangan menyertakan tanda kecil di bagian bawah yang menautkan ke situs itu.

## Isi

- Editor seret dan lepas berbasis [Puck](https://puckeditor.com), dengan pratinjau ponsel, tablet, dan layar lebar, serta simpan otomatis.
- 19 jenis blok, tema warna dan huruf yang bisa diubah, tata letak layar lebar dua kolom.
- Tautan pribadi per tamu (`/nama-undangan?to=kode`) yang menyapa tamu dengan namanya.
- Impor tamu dari CSV atau tempel dari Excel, tombol kirim WhatsApp dengan pesan yang bisa diubah, unduh daftar tautan.
- RSVP, ucapan dan doa (bisa disembunyikan), unduh konfirmasi sebagai CSV.
- QR check-in: tamu yang konfirmasi hadir mendapat QR, penerima tamu memindainya dari halaman Check-in.
- Unggah foto, lagu, dan video.

## Menjalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:3000/dasbor. Tanpa pengaturan apa pun, aplikasi memakai driver lokal: semua data ada di `.data/db.json` dan berkas unggahan di `.data/uploads/`. Tiga undangan contoh dibuat otomatis (`/contoh-cat-air`, `/contoh-rustic`, `/contoh-modern`).

Driver lokal hanya punya satu pemilik dan tidak punya akun. Kalau dijalankan di server yang bisa diakses orang lain, isi `LOCAL_PASSWORD` di `.env.local` supaya dasbor dan editor terkunci.

## Menjalankan dengan Supabase (untuk Vercel dan banyak pengguna)

Di Vercel, driver lokal menulis ke `/tmp`. Itu cukup untuk mencoba, tapi datanya hilang setiap server tidur dan tiap server punya salinan sendiri. Tanpa `LOCAL_PASSWORD`, dasbor di Vercel tertutup untuk semua orang, jadi orang asing tidak bisa menyunting. Untuk situs yang dipakai sungguhan, pakai Supabase:

1. Buat proyek di [Supabase](https://supabase.com).
2. Buka SQL Editor, tempel isi `supabase/migrations/0001_init.sql`, lalu jalankan. Ini membuat tabel, aturan akses (RLS), fungsi check-in, dan bucket penyimpanan `media`.
3. Di Authentication, nyalakan Email (tautan masuk) dan, kalau mau, Google. Tambahkan `https://alamat-situsmu/auth/callback` ke Redirect URLs.
4. Salin `.env.example` ke `.env.local` (atau ke Environment Variables di Vercel) dan isi:

```
DATA_DRIVER=supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=https://alamat-situsmu
```

Server memakai service role key dan memeriksa kepemilikan di kode (`src/lib/owner.ts`, `src/lib/manage.ts`). RLS adalah kunci kedua: anon key tidak bisa membaca tabel apa pun, termasuk nomor telepon tamu, dan pengguna yang masuk hanya bisa menyentuh baris miliknya.

## Pengaturan

| Variabel | Kegunaan |
| --- | --- |
| `DATA_DRIVER` | `local` (bawaan) atau `supabase` |
| `LOCAL_PASSWORD` | Kunci dasbor untuk driver lokal, kosongkan di komputer sendiri |
| `LOCAL_DATA_FILE` | Lokasi berkas data lokal, bawaan `.data/db.json` |
| `SEED_DEMO` | `0` untuk mulai tanpa undangan contoh |
| `NEXT_PUBLIC_SITE_URL` | Alamat publik, dipakai di tautan tamu dan email masuk |
| `NEXT_PUBLIC_WATERMARK_URL` | Tujuan tautan tanda di bawah undangan |

## Struktur

```
src/blocks/      blok undangan (tampilan + pengaturan Puck), registry.ts mendaftarkan semuanya
src/templates/   template awal sebagai data
src/theme/       palet, huruf, dan preset tema
src/store/       antarmuka penyimpanan, driver lokal dan Supabase
src/lib/         logika yang diuji: kepemilikan, tamu, unggahan, CSV, WhatsApp
src/app/         halaman: undangan publik, dasbor, editor, tamu, respon, check-in
```

Menambah blok baru: buat berkas di `src/blocks/`, ekspor `ComponentConfig`, lalu daftarkan di `src/blocks/registry.ts`.

## Perintah

```bash
npm run dev        # server pengembangan
npm test           # uji (vitest)
npm run typecheck  # pemeriksaan TypeScript
npm run lint       # ESLint
npm run build      # build produksi
```

## Lisensi

Kode: MIT. Lihat `LICENSE`.

Logo Jejak (`public/brand`, `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/og-logo.png`) milik Jejak Zaidan dan tidak termasuk lisensi MIT. Kalau kamu memakai kode ini untuk produkmu sendiri, ganti logonya.
