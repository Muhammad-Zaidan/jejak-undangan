import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/store";
import { requireUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { WATERMARK_URL } from "@/lib/site";
import { fontVariables } from "@/app/fonts";
import { Editor } from "./Editor";

export const metadata: Metadata = { title: "Editor", robots: { index: false } };

export default async function EditPage({ params }: PageProps<"/edit/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/edit/${id}`);
  const inv = await ownedInvitation(await getStore(), user, id);
  if (!inv) notFound();
  return (
    <Editor
      id={inv.id}
      slug={inv.slug}
      title={inv.title}
      published={inv.published}
      updatedAt={inv.updatedAt}
      doc={inv.doc}
      watermarkUrl={WATERMARK_URL}
      fontClasses={fontVariables}
    />
  );
}
