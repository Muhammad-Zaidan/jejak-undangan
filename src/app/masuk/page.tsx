import { safeNext } from "@/lib/next-path";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/app/Brand";
import { getCurrentUser } from "@/lib/auth";
import { localAccess } from "@/lib/local-access";
import { supabaseEnabled } from "@/lib/supabase/server";
import { LocalForm, EmailForm } from "./forms";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/masuk">) {
  const raw = (await searchParams).lanjut;
  const lanjut = safeNext(raw);
  const failed = (await searchParams).gagal === "1";
  if (await getCurrentUser()) redirect(lanjut);
  const cloud = supabaseEnabled();
  const access = cloud ? "password" : localAccess();
  if (access === "open") redirect(lanjut);
  const shut = access === "closed";

  return (
    <main className="min-h-dvh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Brand />
        <div className="my-auto w-full max-w-sm py-16">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em]">
            {cloud ? "Masuk untuk menyusun undanganmu" : shut ? "Meja kerja belum dibuka" : "Buka meja kerja"}
          </h1>
          <p className="mt-3 text-ink-2">
            {cloud
              ? "Kami kirim tautan masuk ke emailmu. Tidak perlu kata sandi."
              : shut
                ? "Situs ini sudah online, tapi belum punya cara masuk. Pemiliknya perlu mengisi LOCAL_PASSWORD atau menyambungkan Supabase di pengaturan Vercel."
                : "Instalasi ini dikunci dengan kata sandi dari LOCAL_PASSWORD."}
          </p>
          {failed && <p className="mt-6 rounded-lg bg-seal/10 px-3 py-2 text-sm text-seal">Tautan itu sudah kedaluwarsa atau sudah dipakai. Minta yang baru.</p>}
          {!shut && <div className="mt-8">{cloud ? <EmailForm lanjut={lanjut} /> : <LocalForm lanjut={lanjut} />}</div>}
          {shut && (
            <Link href="/contoh-cat-air" className="ui-btn mt-8 h-11 px-5">
              Lihat contoh undangan
            </Link>
          )}
        </div>
        <p className="text-sm text-ink-3">Gratis dan open source.</p>
      </section>
      <Aside />
    </main>
  );
}

/** A stack of three sealed envelopes in the three template palettes, the product in one picture. */
function Aside() {
  const cards = [
    { bg: "#f3ede4", flap: "#e7dccb", seal: "#9b6b5a", rot: -7, x: -36, y: 28 },
    { bg: "#efe6d4", flap: "#dccaa6", seal: "#7a5a2e", rot: 5, x: 40, y: -6 },
    { bg: "#f4f2ee", flap: "#1d1c1a", seal: "#b4232c", rot: -1.5, x: 0, y: -36 },
  ];
  return (
    <section aria-hidden className="relative hidden overflow-hidden bg-desk-2 lg:block">
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative h-[300px] w-[420px]">
          {cards.map((c, i) => (
            <svg
              key={i}
              viewBox="0 0 420 280"
              className="absolute inset-0 drop-shadow-[0_18px_30px_rgba(22,32,27,0.16)]"
              style={{ transform: `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg)` }}
            >
              <rect width="420" height="280" rx="6" fill={c.bg} />
              <path d="M0 6 Q0 0 6 0 H414 Q420 0 420 6 L210 150 Z" fill={c.flap} />
              <path d="M0 280 L170 130 M420 280 L250 130" stroke="#000" strokeOpacity=".06" />
              <circle cx="210" cy="150" r="22" fill={c.seal} />
              <circle cx="210" cy="150" r="14" fill="none" stroke="#fff" strokeOpacity=".3" />
            </svg>
          ))}
        </div>
      </div>
    </section>
  );
}
