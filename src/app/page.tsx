import Link from "next/link";
import { Brand } from "@/components/app/Brand";
import { Envelope } from "@/components/app/Envelope";
import { inviteFace } from "@/lib/face";
import { WATERMARK_URL } from "@/lib/site";
import { templates } from "@/templates";

const SAMPLE: Record<string, string> = {
  "klasik-cat-air": "/contoh-cat-air",
  rustic: "/contoh-rustic",
  modern: "/contoh-modern",
};

const FEATURES = [
  {
    who: "Untuk kalian berdua",
    items: [
      "Editor seret dan lepas, dengan pratinjau ponsel dan layar lebar",
      "19 jenis blok, masing-masing dengan latar, jarak, dan animasinya sendiri",
      "Warna dan huruf bebas diganti, atau pakai salah satu tema",
      "Foto, lagu, dan video diunggah langsung",
    ],
  },
  {
    who: "Untuk tamu",
    items: [
      "Tautan pribadi yang menyapa tamu dengan namanya",
      "Pesan WhatsApp siap kirim untuk setiap tamu",
      "Konfirmasi hadir, ucapan dan doa, tambah ke kalender, peta lokasi",
      "Amplop digital dengan nomor rekening dan QRIS",
    ],
  },
  {
    who: "Di hari acara",
    items: [
      "QR check-in untuk tamu yang konfirmasi hadir",
      "Pemindai di ponsel penerima tamu, dengan pencarian nama",
      "Jumlah tamu datang terlihat saat itu juga",
      "Unduh semua konfirmasi sebagai CSV",
    ],
  },
];

export default function Home() {
  const host = WATERMARK_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <>
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Brand />
        <div className="flex-1" />
        <a href="#template" className="ui-btn ui-btn-quiet hidden sm:inline-flex">Template</a>
        <Link href="/dasbor" className="ui-btn">Masuk</Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-16">
          <div className="max-w-xl">
            <h1 className="text-[clamp(2.4rem,5.4vw,4.1rem)] leading-[1.02] font-semibold tracking-[-0.035em] [font-stretch:92%]">
              Undangan pernikahan yang kamu susun sendiri, blok demi blok.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-2">
              Mulai dari template yang sudah bergerak indah, lalu buang bagian yang tidak perlu dan tambahkan yang kurang. Kirim ke tiap tamu dengan namanya, dan sambut mereka dengan QR di pintu masuk.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dasbor?baru=1" className="ui-btn ui-btn-seal h-12 px-5 text-base">Mulai menyusun</Link>
              <Link href="/contoh-cat-air" className="ui-btn h-12 px-5 text-base lg:hidden">Buka contoh</Link>
            </div>
            <p className="mt-6 text-sm text-ink-3">Gratis, tanpa iklan, dan kodenya terbuka dengan lisensi MIT.</p>
          </div>
          <Phone src="/contoh-cat-air" />
        </section>

        <section id="template" className="border-t border-rule bg-desk-2/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 className="text-[1.9rem] leading-tight font-semibold tracking-[-0.025em]">Tiga titik awal</h2>
            <p className="mt-2 max-w-xl text-ink-2">Masing-masing punya pembuka, huruf, dan ornamennya sendiri. Buka untuk melihatnya bergerak.</p>
            <ul className="mt-10 grid gap-8 sm:grid-cols-3">
              {templates.map((t) => {
                const face = inviteFace(t.doc);
                return (
                  <li key={t.id}>
                    <a href={SAMPLE[t.id]} className="group block" target="_blank" rel="noreferrer">
                      <div className="rounded-xl p-6" style={{ background: face.palette.bg }}>
                        <Envelope
                          palette={face.palette}
                          initials={face.initials}
                          className="w-full drop-shadow-[0_10px_18px_rgba(22,32,27,0.14)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1"
                        />
                      </div>
                      <p className="mt-4 text-lg font-semibold">{t.name}</p>
                      <p className="text-sm text-ink-2">{t.mood}</p>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <h2 className="max-w-2xl text-[1.9rem] leading-tight font-semibold tracking-[-0.025em]">
            Dari menyusun undangan sampai menyambut tamu di pintu.
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.who} className="border-t-2 border-ink pt-4">
                <h3 className="font-semibold">{f.who}</h3>
                <ul className="mt-3 grid gap-2.5 text-ink-2">
                  {f.items.map((i) => (
                    <li key={i} className="leading-snug">{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-ink px-6 py-8 text-card sm:px-10">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.02em]">Undangan pertamamu siap dalam beberapa menit.</p>
              <p className="mt-1 text-card/70">Pilih template, isi nama dan tanggal, terbitkan.</p>
            </div>
            <Link href="/dasbor?baru=1" className="ui-btn ui-btn-seal h-12 px-5 text-base">Mulai menyusun</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-ink-3 sm:px-8">
          <p>Jejak Undangan, open source dengan lisensi MIT.</p>
          <a href={WATERMARK_URL} className="hover:text-ink">Dibuat oleh {host}</a>
        </div>
      </footer>
    </>
  );
}

/** The sample invitation, live, in a phone. The one moving thing on the page is the product itself. */
function Phone({ src }: { src: string }) {
  return (
    <div className="hidden lg:block" aria-label="Contoh undangan yang bisa dicoba">
      <div className="relative h-[700px] w-[340px] rounded-[2.6rem] bg-ink p-3 shadow-[0_40px_80px_-30px_rgba(22,32,27,0.45)]">
        <div className="absolute top-3 left-1/2 z-10 h-6 w-28 -translate-x-1/2 rounded-b-2xl bg-ink" />
        <iframe src={src} title="Contoh undangan Cat air" className="h-full w-full rounded-[2rem] bg-card" loading="lazy" />
      </div>
      <p className="mt-3 text-center text-sm text-ink-3">Coba buka amplopnya.</p>
    </div>
  );
}
