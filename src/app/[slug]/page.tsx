import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { getStore } from "@/store";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { WATERMARK_URL } from "@/lib/site";
import { getCurrentUser } from "@/lib/auth";
import { loadGuest, loadInvitation } from "./data";
import { isSampleId } from "@/templates/samples";

type Props = PageProps<"/[slug]">;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const inv = await loadInvitation(slug);
  if (!inv) return { title: "Undangan tidak ditemukan", robots: { index: false } };
  if (!inv.published) return { title: "Pratinjau undangan", robots: { index: false, follow: false } };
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
  const query = await searchParams;
  const inv = await loadInvitation(slug);
  if (!inv) notFound();
  // Drafts open only for their owner, and only when asked for a preview.
  const preview = first(query.pratinjau) === "1" && (await getCurrentUser())?.id === inv.ownerId;
  if (!inv.published && !preview) notFound();
  const guest = await loadGuest(inv.id, first(query.to));

  if (!preview && !isSampleId(inv.id))
    after(async () => {
      const store = await getStore();
      await store.recordView(inv.id);
      if (guest) await store.markOpened(guest.id);
    });

  return (
    <>
      {preview && <PreviewRibbon published={inv.published} id={inv.id} />}
    <InvitationRenderer
      doc={inv.doc}
      runtime={{
        invitationId: inv.id,
        slug: inv.slug,
        guest: guest ? { name: guest.name, code: guest.code, qrToken: guest.qrToken } : null,
        watermarkUrl: WATERMARK_URL,
      }}
    />
    </>
  );
}

function PreviewRibbon({ published, id }: { published: boolean; id: string }) {
  return (
    <a
      href={`/edit/${id}`}
      className="fixed top-3 left-1/2 z-[200] -translate-x-1/2 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-card shadow-lg"
      style={{ fontFamily: "var(--font-app)" }}
    >
      {published ? "Pratinjau. Kunjungan ini tidak dihitung." : "Pratinjau draf. Tamu belum bisa membuka alamat ini."} Kembali ke editor
    </a>
  );
}
