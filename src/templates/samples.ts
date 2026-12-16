import { templates } from "./index";
import type { Invitation } from "@/store/types";

/** Public sample per template. Served from the template itself, so they exist with any data driver. */
export const SAMPLE_SLUGS: Record<string, string> = { "klasik-cat-air": "contoh-cat-air", rustic: "contoh-rustic", modern: "contoh-modern" };

const PREFIX = "sample-";
export const isSampleId = (id: string | null | undefined) => typeof id === "string" && id.startsWith(PREFIX);
export const isSampleSlug = (slug: string) => Object.values(SAMPLE_SLUGS).includes(slug);

export function sampleInvitation(slug: string): Invitation | null {
  const t = templates.find((x) => SAMPLE_SLUGS[x.id] === slug);
  if (!t) return null;
  return {
    id: `${PREFIX}${t.id}`,
    ownerId: "",
    slug,
    title: (t.doc.root.props?.title as string) ?? t.name,
    eventType: "wedding",
    templateId: t.id,
    doc: structuredClone(t.doc),
    published: true,
    createdAt: "2026-12-16T00:00:00.000Z",
    updatedAt: "2026-12-16T00:00:00.000Z",
  };
}
