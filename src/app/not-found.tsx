import Link from "next/link";
import { Seal } from "@/components/app/Brand";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-sm text-center">
        <div className="flex justify-center">
          <Seal size={56} letter="?" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">Undangan ini tidak ditemukan</h1>
        <p className="mt-2 text-ink-2">Mungkin alamatnya salah ketik, atau undangannya belum diterbitkan. Coba buka lagi tautan dari pengirim.</p>
        <Link href="/" className="ui-btn mt-8">Ke halaman depan</Link>
      </div>
    </main>
  );
}
