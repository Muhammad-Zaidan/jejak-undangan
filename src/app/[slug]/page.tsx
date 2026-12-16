import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { getStore } from "@/store";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { WATERMARK_URL } from "@/lib/site";
import { loadGuest, loadInvitation } from "./data";

type Props = PageProps<"/[slug]">;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const inv = await loadInvitation(slug);
  if (!inv || !inv.published) return { title: "Undangan tidak ditemukan", robots: { index: false } };
  const guest = await loadGuest(inv.id, first((await searchParams).to));
  const title = (inv.doc.root?.props as { title?: string } | undefined)?.title || inv.title;
  const description = guest ? `Kepada ${guest.name}. Dengan hormat kami mengundang Anda.` : "Dengan hormat kami mengundang Anda.";
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website" },
  };
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const inv = await loadInvitation(slug);
  if (!inv || !inv.published) notFound();
  const guest = await loadGuest(inv.id, first((await searchParams).to));

  after(async () => {
    const store = await getStore();
    await store.recordView(inv.id);
    if (guest) await store.markOpened(guest.id);
  });

  return (
    <InvitationRenderer
      doc={inv.doc}
      runtime={{
        invitationId: inv.id,
        slug: inv.slug,
        guest: guest ? { name: guest.name, code: guest.code, qrToken: guest.qrToken } : null,
        watermarkUrl: WATERMARK_URL,
      }}
    />
  );
}
