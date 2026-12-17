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

Buka http://localhost:3000/dasbor. Tidak perlu mengisi apa pun. Tanpa pengaturan, aplikasi berjalan dalam **mode browser**: setiap pengunjung langsung dapat ruang kerja sendiri yang terikat ke cookie di browsernya. Tidak ada daftar akun dan tidak ada kata sandi, dan orang lain tidak bisa melihat atau menyunting undanganmu. Data ada di `.data/db.json` dan berkas unggahan di `.data/uploads/`.

Tiga contoh (`/contoh-cat-air`, `/contoh-rustic`, `/contoh-modern`) dibuat langsung dari template, jadi selalu ada dengan pengaturan apa pun. RSVP dan ucapan di halaman contoh bisa dicoba tapi tidak disimpan.

Kalau ingin satu pemilik saja di balik kata sandi, isi `LOCAL_PASSWORD`.

## Memasang di Vercel

**Tidak ada variabel lingkungan yang wajib.** Impor repo ini di Vercel lalu deploy, dan situsnya langsung bisa dipakai dalam mode browser.

Catatan mode browser di Vercel: data ditulis ke `/tmp`, yang hilang setiap server tidur dan tidak dibagi antar-server. Dasbor menampilkan peringatan ini ke pengguna. Cocok untuk mencoba, bukan untuk undangan sungguhan.

Untuk data permanen dan masuk dengan email, sambungkan Supabase (paket gratis cukup):

1. Buat proyek di [Supabase](https://supabase.com), atau pasang integrasi Supabase dari Marketplace Vercel supaya kuncinya terisi sendiri.
2. Buka SQL Editor di Supabase, tempel isi `supabase/migrations/0001_init.sql`, lalu jalankan. Ini membuat tabel, aturan akses (RLS), fungsi check-in, dan bucket penyimpanan `media`.
3. Di Authentication > URL Configuration, isi Site URL dengan alamat situsmu dan tambahkan `https://alamat-situsmu/auth/callback` ke Redirect URLs. Email (tautan masuk) sudah menyala bawaan.
4. Isi variabel ini di Vercel (Settings > Environment Variables), lalu deploy ulang:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

Begitu ketiganya ada, aplikasi otomatis pindah ke Supabase: pengguna masuk lewat tautan di email dan undangannya tersimpan permanen. Nama dari integrasi Vercel (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) juga dikenali. Untuk tombol Google, nyalakan penyedia Google di Supabase lalu isi `NEXT_PUBLIC_AUTH_GOOGLE=1`.

Server memakai service role key dan memeriksa kepemilikan di kode (`src/lib/owner.ts`, `src/lib/manage.ts`). RLS adalah kunci kedua: anon key tidak bisa membaca tabel apa pun, termasuk nomor telepon tamu, dan pengguna yang masuk hanya bisa menyentuh baris miliknya.

Dua batas paket gratis Supabase: proyek dijeda setelah seminggu tanpa aktivitas (buka lagi dari dasbor Supabase), dan email bawaan hanya terkirim ke anggota tim proyek Supabase-mu, paling banyak 2 per jam. Supaya orang lain bisa masuk, sambungkan SMTP sendiri di Authentication > Emails.

## Pengaturan

Semuanya opsional.

| Variabel | Kegunaan |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Ketiganya terisi: akun email dan data di Supabase |
| `NEXT_PUBLIC_AUTH_GOOGLE` | `1` untuk menampilkan tombol masuk dengan Google |
| `LOCAL_PASSWORD` | Tanpa Supabase: satu pemilik di balik kata sandi, bukan ruang per browser |
| `LOCAL_DATA_FILE` | Lokasi berkas data lokal, bawaan `.data/db.json` (di Vercel `/tmp/jejak-undangan/db.json`) |
| `DATA_DRIVER` | `local` untuk mengabaikan kunci Supabase yang ada |
| `NEXT_PUBLIC_SITE_URL` | Alamat publik untuk tautan tamu dan email masuk. Kosong: alamat dari permintaan |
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
