import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/store";
import { requireUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { inviteFace } from "@/lib/face";
import type { Rsvp } from "@/store/types";
import { ManageShell } from "../ManageShell";
import { WishList } from "./WishList";

export const metadata: Metadata = { title: "Respon", robots: { index: false } };

const ATTEND: Record<Rsvp["attendance"], { label: string; cls: string }> = {
  hadir: { label: "Hadir", cls: "bg-ok/12 text-ok" },
  ragu: { label: "Masih ragu", cls: "bg-brass/20 text-ink" },
  tidak: { label: "Tidak hadir", cls: "bg-ink/8 text-ink-2" },
};

const when = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(iso));

export default async function ResponsesPage({ params }: PageProps<"/edit/[id]/respon">) {
  const { id } = await params;
  const user = await requireUser(`/edit/${id}/respon`);
  const store = await getStore();
  const inv = await ownedInvitation(store, user, id);
  if (!inv) notFound();
  const [stats, rsvps, wishes] = await Promise.all([store.stats(id), store.listRsvps(id), store.listWishes(id, { includeHidden: true })]);
  const face = inviteFace(inv.doc, inv.title);
  const newest = [...rsvps].reverse();
  const figures = [
    { n: stats.rsvpHadir, label: "akan hadir", note: `${stats.pax} orang termasuk pendamping` },
    { n: stats.rsvpRagu, label: "masih ragu" },
    { n: stats.rsvpTidak, label: "tidak hadir" },
    { n: stats.views, label: "kali dibuka", note: stats.guests ? `${stats.opened} dari ${stats.guests} tamu bernama` : undefined },
  ];

  return (
    <ManageShell
      user={user}
      id={id}
      active="respon"
      title={face.names || inv.title}
      actions={
        rsvps.length > 0 && (
          <Link href={`/edit/${id}/respon/csv`} className="ui-btn" prefetch={false}>
            Unduh konfirmasi (CSV)
          </Link>
        )
      }
    >
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-rule shadow-[inset_0_0_0_1px_var(--color-rule)] lg:grid-cols-4">
        {figures.map((f) => (
          <div key={f.label} className="bg-card px-5 py-5">
            <dt className="sr-only">{f.label}</dt>
            <dd>
              <span className="block text-[2.4rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">{f.n}</span>
              <span className="mt-1.5 block text-sm text-ink-2">{f.label}</span>
              {f.note && <span className="block text-xs text-ink-3">{f.note}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <section aria-labelledby="konfirmasi">
          <h2 id="konfirmasi" className="text-lg font-semibold tracking-[-0.01em]">Konfirmasi kehadiran</h2>
          {newest.length === 0 ? (
            <p className="mt-3 text-sm text-ink-3">Belum ada yang mengisi. Konfirmasi dari tamu muncul di sini.</p>
          ) : (
            <ul className="mt-4 divide-y divide-rule rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--color-rule)]">
              {newest.map((r) => (
                <li key={r.id} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ATTEND[r.attendance].cls}`}>{ATTEND[r.attendance].label}</span>
                    {r.attendance !== "tidak" && <span className="text-sm text-ink-2">{r.pax} orang</span>}
                    <span className="ml-auto text-xs text-ink-3">{when(r.createdAt)}</span>
                  </div>
                  {r.message && <p className="mt-1 text-sm text-ink-2">{r.message}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="ucapan">
          <h2 id="ucapan" className="text-lg font-semibold tracking-[-0.01em]">Ucapan dan doa</h2>
          <p className="mt-1 text-sm text-ink-2">Sembunyikan ucapan yang tidak pantas. Tamu lain tidak akan melihatnya.</p>
          <WishList id={id} wishes={[...wishes].reverse().map((w) => ({ ...w, when: when(w.createdAt) }))} />
        </section>
      </div>
    </ManageShell>
  );
}
