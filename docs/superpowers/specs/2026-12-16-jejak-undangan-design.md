# Rancangan: Platform Undangan Digital (open source)

Tanggal: 16 Desember 2026 · Status: menunggu persetujuan rab

## 1. Tujuan dan alasannya

Platform web gratis dan open source untuk membuat undangan pernikahan digital. Pengguna menyusun undangannya dari blok yang bisa ditambah, dihapus, diurutkan, dan diatur isinya, lalu membagikan tautan ke tamu. Hasilnya harus terasa sekelas undangan buatan rab sendiri (acuan: proyek Fawaz & Bella, TEMP_EINV_02): amplop pembuka beranimasi, musik, video, transisi halus saat menggulir.

Keputusan rab (16 Des 2026):
- Open source dan gratis, tanpa pembayaran.
- Semua template punya tanda air yang menaut ke web rab.
- Editor berupa susunan blok, dan setiap blok dibuat sedinamis mungkin.
- Pernikahan dulu, jenis acara lain menyusul.
- Fitur: semua fitur dari contohnya, nama tamu di tautan, kirim lewat WhatsApp, QR check-in, ditambah fitur lain.
- Stack: Next.js, Supabase, Vercel.

### Sasaran
- Pasangan bisa membuat undangan lengkap dari HP atau laptop dalam waktu kurang dari 30 menit tanpa menulis kode.
- Undangan yang dibuka tamu tetap mulus di HP murah (animasi tidak patah, halaman pertama tampil cepat).
- Kode mudah dipasang sendiri (self-host) oleh orang lain.

### Bukan sasaran (versi pertama)
- Kanvas bebas ala Canva (elemen digeser ke posisi mana saja).
- Pembayaran, paket, atau langganan.
- Jenis acara selain pernikahan (struktur datanya disiapkan, isinya belum).
- Aplikasi HP native.

### Yang dianggap gagal walaupun jalan
- Animasi tersendat atau tata letak berantakan di HP.
- Editor terasa seperti mengisi formulir panjang, bukan menyusun undangan.
- Data tamu (nomor HP, RSVP) bisa dibaca orang lain.

## 2. Cara membangun yang dipertimbangkan

| Pilihan | Untung | Rugi |
|---|---|---|
| **A. Puck (editor blok open source, MIT) + blok buatan sendiri** | Seret-lepas blok, panel pengaturan, urutan, dan pratinjau sudah jadi. Waktu habis untuk blok dan animasi, bagian yang membuat produk ini menarik. | Tampilan editor perlu disesuaikan agar terasa seperti produk sendiri. Ikut versi pustaka pihak lain. |
| B. Editor blok dibuat sendiri dari nol (dnd-kit + form) | Kendali penuh atas tampilan dan perilaku editor. | Berminggu-minggu untuk hal yang sudah ada di A (undo, drag, pratinjau, panel). |
| C. Editor berbasis formulir per bagian (tanpa seret-lepas) | Paling cepat dibuat. | Tidak memenuhi permintaan "bisa diedit seperti Canva". |

**Pilihan: A**, keputusan Claude. Puck (`@puckeditor/core` 0.24, MIT, mendukung React 19) dipakai sebagai mesin editor. Setiap blok undangan adalah komponen React biasa dengan definisi field, jadi blok tetap bisa dipakai di luar Puck kalau suatu saat diganti.

## 3. Rancangan

### 3.1 Halaman dan alur
- **Beranda**: penjelasan singkat, galeri template, tombol "Buat undangan".
- **Masuk**: lewat email (magic link) atau Google, memakai Supabase Auth.
- **Dasbor**: daftar undangan milik pengguna, statistik ringkas.
- **Editor** `/edit/[id]`: kiri daftar blok, tengah pratinjau HP/laptop, kanan pengaturan blok terpilih. Tombol Simpan, Pratinjau, Terbitkan.
- **Undangan publik** `/{slug}?to={kode-tamu}`: halaman yang dibuka tamu.
- **Kelola tamu** `/edit/[id]/tamu`: daftar tamu, impor CSV, tombol kirim WhatsApp, unduh QR.
- **Check-in** `/checkin/[id]`: pemindai QR untuk penerima tamu di lokasi.
- **RSVP dan ucapan** `/edit/[id]/respon`: rekap, sembunyikan ucapan, ekspor CSV.

### 3.2 Blok versi pertama
Setiap blok punya tiga kelompok pengaturan yang sama: **Isi**, **Gaya** (warna, latar, font, ornamen, jarak), dan **Animasi** (pola masuk, durasi, jeda, efek parallax). Itu yang membuat blok "sedinamis mungkin".

Dari contoh rab:
1. Sampul amplop pembuka (gaya amplop, buku, tirai; nama tamu dari tautan)
2. Pemutar musik (unggah lagu atau pilih dari pustaka, putar setelah amplop dibuka)
3. Hero dengan video atau foto latar
4. Kutipan atau ayat
5. Hitung mundur
6. Profil mempelai (foto, nama, orang tua, Instagram)
7. Detail acara (akad, resepsi, jumlah sesi bebas; peta; tombol simpan ke kalender)
8. Galeri foto (grid, carousel, masonry; lightbox)
9. Amplop digital (rekening, e-wallet, gambar QRIS, alamat kirim kado; tombol salin)
10. RSVP (hadir atau tidak, jumlah orang, pesan)
11. Dinding ucapan (realtime, gaya daftar atau gelembung melayang)
12. Navigasi bawah (otomatis mengikuti blok yang ada)

Tambahan dari Claude:
13. Kisah cinta (linimasa)
14. Siaran langsung (tautan YouTube atau Zoom, muncul tombol saat acara berjalan)
15. Kode busana (palet warna dan keterangan)
16. Turut mengundang (daftar nama)
17. Video bebas (YouTube atau unggahan)
18. Teks bebas dan pemisah ornamen
19. Tanda air (wajib, di akhir halaman, tidak bisa dihapus dari editor)

### 3.3 Fitur di luar blok
- **Nama tamu di tautan**: setiap tamu punya kode pendek; tautan `/{slug}?to=kode` menampilkan "Kepada Yth. {nama}" dan mengisi nama di RSVP.
- **Kirim lewat WhatsApp**: tombol per tamu membuka WhatsApp dengan pesan template yang bisa diubah (memakai tautan `wa.me`, tidak mengirim otomatis).
- **QR check-in**: QR per tamu bisa diunduh atau ditampilkan di undangan; penerima tamu memindai lewat kamera HP di halaman check-in, tercatat jam kedatangannya.
- **Impor tamu dari CSV** (nama, nomor HP, kelompok).
- **Statistik**: berapa tamu membuka undangan, jumlah RSVP hadir dan tidak, jumlah orang.
- **Tema global**: palet warna, pasangan font, ornamen bunga, gaya transisi antar blok. Template = tema + susunan blok awal.
- **Pratinjau tautan** (gambar dan judul saat dibagikan di WhatsApp) dibuat otomatis per undangan.
- **Dua bahasa** untuk teks bawaan (Indonesia dan Inggris).
- **Mode simpan tanggal** (save the date): versi singkat sebelum undangan lengkap.

### 3.4 Template awal
Tiga template yang dibangun ulang dari karya rab sebelumnya: gaya cat air klasik (TEMP_EINV_02), rustic (rustic-charm-inviter), dan satu minimalis modern.

### 3.5 Data (Supabase)
- `invitations`: pemilik, slug, judul, data blok (JSON dari Puck), tema (JSON), status (draf/terbit), tanggal acara.
- `guests`: undangan, nama, nomor HP, kelompok, kode tautan, token QR, waktu dibuka, waktu check-in.
- `rsvps`: undangan, tamu (opsional), nama, kehadiran, jumlah orang, pesan, waktu.
- `wishes`: undangan, nama, pesan, tersembunyi atau tidak, waktu.
- Penyimpanan berkas: foto, video, musik per undangan, dikompres sebelum diunggah.
- Keamanan: Row Level Security; tamu hanya bisa menulis RSVP dan ucapan, tidak bisa membaca data tamu lain atau nomor HP.

### 3.6 Teknis
- Next.js (App Router, TypeScript), Tailwind CSS, Motion (framer-motion) untuk animasi, Puck untuk editor.
- Halaman undangan dirender di server dan disimpan sementara (cache), jadi tamu membukanya cepat; ucapan memakai Supabase Realtime.
- Animasi hanya memakai transform dan opacity, dan menghormati pengaturan "kurangi gerakan" di HP.
- Satu repositori, dengan berkas `.env.example` dan panduan self-host di README.

## 4. Keputusan yang diambil Claude (bisa diubah)
- Puck sebagai mesin editor (lihat bagian 2).
- Tanda air menaut ke https://jejakzaidan.vercel.app dan bisa diganti lewat satu pengaturan.
- Lisensi MIT. Catatan: tanda air terjamin di situs yang rab jalankan sendiri; orang yang memasang kodenya sendiri secara teknis bisa menghapusnya.
- Masuk dengan magic link email dan Google.
- WhatsApp lewat tautan `wa.me` (dibuka manual per tamu), bukan pengiriman otomatis massal, karena pengiriman massal butuh layanan berbayar dan berisiko nomor diblokir.

## 5. Yang diserahkan ke pembangun
- Nama produk dan domain (sementara: "Jejak Undangan").
- Detail visual editor dan beranda, mengikuti gaya web rab.
- Urutan pengerjaan dan pembagian rilis.
