import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/store";
import { requireUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { guestLink } from "@/lib/manage";
import { siteOrigin } from "@/lib/origin";
import { inviteFace } from "@/lib/face";
import { ManageShell } from "../ManageShell";
import { GuestManager, type GuestRow } from "./GuestManager";

export const metadata: Metadata = { title: "Tamu", robots: { index: false } };

export default async function GuestsPage({ params }: PageProps<"/edit/[id]/tamu">) {
  const { id } = await params;
  const user = await requireUser(`/edit/${id}/tamu`);
  const store = await getStore();
  const inv = await ownedInvitation(store, user, id);
  if (!inv) notFound();
  const [guests, rsvps, origin] = await Promise.all([store.listGuests(id), store.listRsvps(id), siteOrigin()]);
  const answer = new Map<string, (typeof rsvps)[number]>();
  for (const r of rsvps) if (r.guestId && !answer.has(r.guestId)) answer.set(r.guestId, r); // list is newest first, keep each guest's latest
  const face = inviteFace(inv.doc, inv.title);
  const rows: GuestRow[] = guests.map((g) => ({
    id: g.id,
    name: g.name,
    phone: g.phone,
    group: g.group,
    link: guestLink(origin, inv.slug, g.code),
    qrToken: g.qrToken,
    openCount: g.openCount,
    checkedInAt: g.checkedInAt,
    attendance: answer.get(g.id)?.attendance ?? null,
    pax: answer.get(g.id)?.pax ?? 0,
  }));
  const opened = rows.filter((r) => r.openCount > 0).length;
  return (
    <ManageShell
      user={user}
      id={id}
      active="tamu"
      title={face.names || inv.title}
      sub={rows.length ? `${rows.length} tamu, ${opened} sudah membuka undangan.` : "Tambahkan tamu untuk membuat tautan pribadi tiap orang."}
      actions={
        rows.length > 0 && (
          <Link href={`/edit/${id}/tamu/csv`} className="ui-btn" prefetch={false}>
            Unduh daftar tautan
          </Link>
        )
      }
    >
      {!inv.published && (
        <p className="mb-6 rounded-xl bg-brass/15 px-4 py-3 text-sm text-ink">
          Undangan ini masih draf. Tautan tamu baru bisa dibuka setelah kamu menerbitkannya di editor.
        </p>
      )}
      <GuestManager id={id} rows={rows} couple={face.names || inv.title} />
    </ManageShell>
  );
}
