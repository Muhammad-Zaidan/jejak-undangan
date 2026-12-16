import type { Metadata } from "next";
import Link from "next/link";
import { getStore } from "@/store";
import { requireUser } from "@/lib/auth";
import { appMode } from "@/lib/mode";
import { inviteFace, longDate } from "@/lib/face";
import { templates } from "@/templates";
import { AppHeader } from "@/components/app/AppHeader";
import { Envelope } from "@/components/app/Envelope";
import type { Invitation, InvitationStats } from "@/store/types";
import { NewInvitation } from "./NewInvitation";
import { DeleteButton } from "./DeleteButton";

export const metadata: Metadata = { title: "Undanganmu", robots: { index: false } };

export default async function Dashboard({ searchParams }: PageProps<"/dasbor">) {
  const user = await requireUser("/dasbor");
  const store = await getStore();
  const list = await store.listInvitations(user.id);
  const stats = await Promise.all(list.map((i) => store.stats(i.id)));
  const startOpen = (await searchParams).baru === "1" || list.length === 0;
  const choices = templates.map((t) => ({ id: t.id, name: t.name, mood: t.mood, face: inviteFace(t.doc) }));

  return (
    <>
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-8">
          <div>
            <h1 className="text-[2.1rem] leading-none font-semibold tracking-[-0.025em]">Undanganmu</h1>
            <p className="mt-2 text-ink-2">
              {list.length === 0 ? "Belum ada undangan. Pilih satu template untuk mulai." : `${list.length} undangan di meja kerja.`}
            </p>
          </div>
        </div>

        {appMode() === "browser" && <BrowserNote temporary={Boolean(process.env.VERCEL)} />}

        <NewInvitation templates={choices} startOpen={startOpen} />

        {list.length > 0 && (
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((inv, i) => (
              <Card key={inv.id} inv={inv} stats={stats[i]} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function Card({ inv, stats }: { inv: Invitation; stats: InvitationStats }) {
  const face = inviteFace(inv.doc, inv.title);
  const when = longDate(face.date);
  const line = [
    `${stats.guests} tamu`,
    stats.guests ? `${stats.opened} sudah buka` : null,
    `${stats.rsvpHadir} hadir${stats.pax ? ` (${stats.pax} orang)` : ""}`,
    `${stats.wishes} ucapan`,
  ].filter(Boolean);
  const live = inv.published ? `/${inv.slug}` : `/${inv.slug}?pratinjau=1`;
  return (
    <li className="group">
      <Link
        href={`/edit/${inv.id}`}
        className="block rounded-xl p-6 transition-colors"
        style={{ background: face.palette.bg }}
        aria-label={`Sunting ${inv.title}`}
      >
        <Envelope
          palette={face.palette}
          initials={face.initials}
          className="w-full drop-shadow-[0_10px_18px_rgba(22,32,27,0.14)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1"
        />
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold tracking-[-0.01em]">{face.names || inv.title}</h2>
          <p className="truncate text-sm text-ink-3">
            {when ? `${when}, ` : ""}/{inv.slug}
          </p>
        </div>
        <span
          className={`mt-1 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            inv.published ? "bg-ok/12 text-ok" : "bg-ink/8 text-ink-2"
          }`}
        >
          {inv.published ? "Terbit" : "Draf"}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink-2">{line.join(", ")}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link href={`/edit/${inv.id}`} className="ui-btn ui-btn-seal h-9">Sunting</Link>
        <Link href={`/edit/${inv.id}/tamu`} className="ui-btn h-9">Tamu</Link>
        <Link href={`/edit/${inv.id}/respon`} className="ui-btn h-9">Respon</Link>
        <a href={live} target="_blank" rel="noreferrer" className="ui-btn ui-btn-quiet h-9">
          {inv.published ? "Buka" : "Pratinjau"}
        </a>
        <DeleteButton id={inv.id} title={face.names || inv.title} />
      </div>
    </li>
  );
}

/** Without Supabase there is no sign-in: say plainly where the work lives so nobody loses it by surprise. */
function BrowserNote({ temporary }: { temporary: boolean }) {
  return (
    <p className="mb-8 max-w-2xl rounded-xl bg-card px-4 py-3 text-sm leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_var(--color-rule)]">
      {temporary
        ? "Ini mode coba. Undangan di sini terikat ke browser ini dan disimpan sementara, jadi bisa hilang. Begitu pemilik situs menyambungkan Supabase, kamu masuk dengan email dan undangan tersimpan permanen."
        : "Tidak perlu akun: undanganmu terikat ke browser ini. Buka lagi dari browser yang sama untuk menyuntingnya."}
    </p>
  );
}
