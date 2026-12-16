import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/store";
import { requireUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { inviteFace } from "@/lib/face";
import { ManageShell } from "@/app/edit/[id]/ManageShell";
import { CheckinDesk } from "./CheckinDesk";

export const metadata: Metadata = { title: "Check-in tamu", robots: { index: false } };

export default async function CheckinPage({ params }: PageProps<"/checkin/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/checkin/${id}`);
  const store = await getStore();
  const inv = await ownedInvitation(store, user, id);
  if (!inv) notFound();
  const guests = await store.listGuests(id);
  const face = inviteFace(inv.doc, inv.title);
  return (
    <ManageShell user={user} id={id} active="checkin" title={face.names || inv.title} sub="Buka halaman ini di ponsel penerima tamu, lalu pindai QR dari undangan tamu.">
      <CheckinDesk
        id={id}
        guests={guests.map((g) => ({ name: g.name, group: g.group, token: g.qrToken, checkedInAt: g.checkedInAt }))}
      />
    </ManageShell>
  );
}
